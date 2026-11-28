import React from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import CircleProgress from '../../components/charts/CircleProgress';
import AreaChart from '../../components/charts/AreaChart';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import DoughnutChart from '../../components/charts/DoughnutChart';


const ProfileAnalytical: React.FC = () => {


  return (
    <>
      {/* page title */}
      <div className="container-fluid py-3">
        <div className="row align-items-center page-title">
          <div className="col col-sm mb-3 mb-sm-0 order-1">
            <h5 className="mb-0">Analytical Profile</h5>
            <p className="text-secondary small">Analytical data preview for profile</p>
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
                    <select className="form-control choices" id="titltfilterlist" multiple={true}>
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
            <li className="breadcrumb-item bi active" aria-current="page">Analytical</li>
          </ol>
        </nav>
      </div>

      {/* content */}
      <div className="container mt-3" id="main-content">
        <div className="card adminuiux-card mb-3 mb-lg-4 overflow-hidden">
          <figure className="coverimg position-fixed-bg w-100 height-250 mb-0">
            <img src={asset('assets/img/background-image/backgorund-image-3.jpg')} className="mw-100" alt="" />
          </figure>
          <div className="card-body">
            <div className="row gx-3 justify-content-center">
              <div className="col-auto px-4 px-lg-5 mb-3 mb-md-0">
                <figure className="avatar avatar-160 coverimg rounded-circle mt--100 shadow-md">
                  <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                </figure>
              </div>
              <div className="col-12 col-md mb-3 mb-md-0 text-center text-md-start">
                <h2><span className="text-gradient">AdminUIUX</span> <span className="badge bg-theme-1 theme-green rounded vm fw-normal fs-12"><i className="bi bi-check-circle me-1"></i>Active</span></h2>
                <p className="text-secondary mb-3"><i className="bi bi-geo-alt me-2"></i>D25, Amalika Empire, DD Street, San Jose, United States</p>
                <p>
                  <a href="tel:+18358638952581" className="badge badge-light text-bg-theme-1 rounded-5 theme-green fs-14 mb-1">
                    <span className="avatar avatar-30 rounded-circle me-1 bg-theme-1-subtle text-theme-1 vm"><i className="bi bi-telephone"></i></span> +1835863895A2581
                  </a>
                  <a href="mailto:information@adminuiux.com" className="badge badge-light text-bg-theme-1 rounded-5 theme-yellow fs-14 mb-1">
                    <span className="avatar avatar-30 rounded-circle me-1 bg-theme-1-subtle text-theme-1 vm"><i className="bi bi-envelope"></i></span> test@adminuiux.com
                  </a>
                </p>
              </div>
              <div className="col-12 col-md-auto text-center text-md-end">
                <p className="small text-secondary mb-2">Share</p>
                <ul className="nav justify-content-center">
                  <li className="nav-item">
                    <a className="nav-link px-2" href="https://www.facebook.com/adminuiux/" target="_blank">
                      <i className="bi bi-facebook h5"></i>
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link px-2" href="https://x.com/admiinuiux" target="_blank">
                      <i className="bi bi-twitter h5"></i>
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link px-2" href="https://linkedin.com/company/adminuiux" target="_blank">
                      <i className="bi bi-linkedin h5"></i>
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link px-2" href="https://www.instagram.com/adminuiux/" target="_blank">
                      <i className="bi bi-instagram h5"></i>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <ul className="nav nav-pills justify-content-center mb-3 mb-lg-4" role="tablist">
          <li className="nav-item">
            <a className="nav-link active" id="basicdetails-tab" data-bs-toggle="tab" data-bs-target="#basicdetails" role="tab" aria-controls="basicdetails">Basic</a>
          </li>
          <li className="nav-item">
            <a className="nav-link " id="analytics-tab" data-bs-toggle="tab" data-bs-target="#analytics" role="tab" aria-controls="analytics">Analytic</a>
          </li>
          <li className="nav-item">
            <a className="nav-link" id="payments-tab" data-bs-toggle="tab" data-bs-target="#payments" role="tab" aria-controls="payments">Payments</a>
          </li>
        </ul>

        <div className="tab-content" id="adminux-myprofileanalyticstabs">
          <div className="tab-pane fade show active" id="basicdetails" role="tabpanel" aria-labelledby="basicdetails-tab">
            <div className="row gx-3 gx-lg-4">
              <div className="col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <h6 className="mb-3">Birthday</h6>
                    <div className="row gx-3">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded coverimg">
                          <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                        </figure>
                      </div>
                      <div className="col">
                        <h6 className="mb-0">25-12-1992</h6>
                        <p className="small text-secondary">New York, United States</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <h6 className="mb-3">Working in</h6>
                    <div className="row gx-3">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded coverimg">
                          <img src={asset('assets/img/modern-ai-image/company6.png')} alt="" />
                        </figure>
                      </div>
                      <div className="col">
                        <h6 className="mb-0">2019-Present</h6>
                        <p className="small text-secondary">Lead Manager</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <h6 className="mb-3">Education</h6>
                    <div className="row gx-3">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded coverimg">
                          <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} alt="" />
                        </figure>
                      </div>
                      <div className="col">
                        <h6 className="mb-0">BA, LLB</h6>
                        <p className="small text-secondary">From Rajkumar Alexis University</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card bg-theme-r-gradient text-white mb-3 mb-lg-4">
                  <div className="card-body bg-none">
                    <h6 className="mb-3">Customize and Update</h6>
                    <div className="row gx-3">
                      <div className="col-auto">
                        <div className="avatar avatar-40 rounded bg-white-opacity text-white">
                          <i className="bi bi-pencil"></i>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="mb-0">Stay up to date</h6>
                        <p className="small text-secondary"><a className="text-white style-none">Edit Profile</a></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="row gx-3 gx-lg-4 align-items-center mb-3 mb-lg-4">
              <div className="col-auto">
                <i className="bi bi-geo-alt h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Addresses</h6>
                <p className="small text-secondary">Manage your addresses for Delivery</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-link btn-sm"><i className="bi bi-plus me-2"></i>Add Address</a>
              </div>
            </div>
            <div className="row gx-3 gx-lg-4">
              <div className="col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-header">
                    <div className="row gx-3 align-items-center">
                      <div className="col">
                        <h6 className="mb-0">Address 1</h6>
                        <p className="text-secondary small">This is default</p>
                      </div>
                      <div className="col-auto">
                        <div className="dropdown d-inline-block">
                          <a className="btn btn-square btn-link text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="true" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots-vertical"></i>
                          </a>
                          <ul className="dropdown-menu dropdown-menu-end" data-bs-popper="static">
                            <li><a className="dropdown-item" >Edit</a></li>
                            <li><a className="dropdown-item active" >Mark as default</a></li>
                            <li><a className="dropdown-item text-danger" >Delete</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <h6>Max Doe</h6>
                    <p>+15896255A55669</p>
                    <p className="text-secondary mb-3">D25, Amalika Empire, DD Street,<br />San Jose, United States</p>
                    <span className="badge badge-light text-bg-theme-1 theme-yellow ps-1"><i className="avatar avatar-20 rounded-circle bi bi-house-door me-1 vm "></i>Home</span>
                  </div>
                </div>
              </div>
              <div className=" col-12 col-md-6 col-lg-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-header">
                    <div className="row gx-3 align-items-center">
                      <div className="col">
                        <h6 className="mb-0">Address 2</h6>
                        <p className="text-secondary small">This is secondary</p>
                      </div>
                      <div className="col-auto">
                        <div className="dropdown d-inline-block">
                          <a className="btn btn-square btn-link text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="true" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots-vertical"></i>
                          </a>
                          <ul className="dropdown-menu dropdown-menu-end" data-bs-popper="static">
                            <li><a className="dropdown-item" >Edit</a></li>
                            <li><a className="dropdown-item" >Mark as default</a></li>
                            <li><a className="dropdown-item text-danger" >Delete</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <h6>AdminUIUX</h6>
                    <p>+15896255A55669</p>
                    <p className="text-secondary mb-3">D25, Amalika Empire, DD Street,<br />San Jose, United States</p>
                    <span className="badge badge-light text-bg-theme-1 theme-green ps-1"><i className="avatar avatar-20 rounded-circle bi bi-building me-1 vm "></i>Office</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="row gx-3 gx-lg-4 align-items-center mb-3 mb-lg-4">
              <div className="col-auto">
                <i className="bi bi-bag h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Recent Orders</h6>
                <p className="small text-secondary">Manage your recent orders</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-link btn-sm"><i className="bi bi-shop vm me-2"></i>Visit Store</a>
              </div>
            </div>
            <div className="row gx-3 gx-lg-4">
              <div className="col-12 col-xxl-6">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto mb-3 mb-md-0">
                        <figure className="avatar avatar-40 border mb-0 coverimg rounded">
                          <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                        </figure>
                      </div>
                      <div className="col-9 col-xs-10 col-md-4 mb-3 mb-md-0">
                        <p className="mb-0">Shoes</p>
                        <p className="text-secondary small">1 item - SKUID: SH02521...</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">80.00</p>
                        <p className="text-secondary small">USD</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">Status</p>
                        <p className="text-secondary small">Shipped</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">Payment</p>
                        <p className=""><span className="badge badge-light text-bg-theme-1 theme-green">Paid</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="dropdown d-inline-block">
                          <a className="text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots"></i>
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
                  <div className="card-footer border-top">
                    <ul className="progress-stepbar">
                      <li className="completed"><span>Order Placed</span></li>
                      <li className="completed"><span>Packed</span></li>
                      <li className="completed"><span>Invoiced</span></li>
                      <li className="stop"><span>Shipped</span></li>
                      <li><span>Delivered</span></li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="col-12 col-xxl-6">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto mb-3 mb-md-0">
                        <figure className="avatar avatar-40 border mb-0 coverimg rounded">
                          <img src={asset('assets/img/adminux/product-2.jpg')} alt="" />
                        </figure>
                      </div>
                      <div className="col-9 col-xs-10 col-md-4 mb-3 mb-md-0">
                        <p className="mb-0">Titan Watch</p>
                        <p className="text-secondary small">1 item - SKUID: SH02631...</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">43.00</p>
                        <p className="text-secondary small">USD</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">Status</p>
                        <p className="text-secondary small">Invoiced</p>
                      </div>
                      <div className="col">
                        <p className="mb-0">Payment</p>
                        <p className="text-green small"><span className="badge badge-light text-bg-theme-1 theme-orange">COD</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="dropdown d-inline-block">
                          <a className="text-secondary no-caret dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots"></i>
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
                  <div className="card-footer border-top">
                    <ul className="progress-stepbar">
                      <li className="completed"><span>Order Placed</span></li>
                      <li className="completed"><span>Packed</span></li>
                      <li className="stop"><span>Invoiced</span></li>
                      <li className=""><span>Shipped</span></li>
                      <li><span>Delivered</span></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="tab-pane fade" id="analytics" role="tabpanel" aria-labelledby="analytics-tab">
            <div className="row gx-3 gx-lg-4">
              <div className="col-12 col-md-12 col-lg-6">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <div className="row align-items-center mb-3 mb-lg-4">
                      <div className="col-auto">
                        <div className="avatar avatar-100 position-relative z-index-0">
                          <div className="position-absolute start-50 top-50 translate-middle text-center z-index-0">
                            <div className="text-center lh-20 w-100">
                              <h6 className="mb-0">46</h6>
                              <p className="text-secondary small">Total</p>
                            </div>
                          </div>
                          <DoughnutChart
                            labels={['Food', 'Transport', 'Children', 'Home', 'Other']}
                            data={[40, 10, 15, 25, 10]}
                            colors={['#fcab16', '#08a046', '#c80036', '#0249e8', '#becede']}
                            cutout="70%"
                            height={100}
                          />
                        </div>
                      </div>
                      <div className="col">
                        <p className="mb-2"><span className="avatar avatar-10 rounded-circle bg-red me-1"></span> 12 UI/UX</p>
                        <p className="mb-2"><span className="avatar avatar-10 rounded-circle bg-yellow me-1"></span> 20 Development </p>
                        <p><span className="avatar avatar-10 rounded-circle bg-blue me-1"></span> 14 Business Development</p>
                      </div>
                    </div>
                    <div className="height-160 w-100">
                      <AreaChart
                        data={[10, 20, 15, 25, 18, 30, 22]}
                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
                        color="#08a046"
                        height={160}
                        scalesx={true}
                        scalesy={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-12 col-lg-6">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <div className="row align-items-center mb-3 mb-lg-4">
                      <div className="col-auto">
                        <div className="avatar avatar-100 position-relative z-index-0">
                          <div className="position-absolute start-50 top-50 translate-middle text-center z-index-0">
                            <div className="text-center lh-20 w-100">
                              <h6 className="mb-0">46</h6>
                              <p className="text-secondary small">Total</p>
                            </div>
                          </div>
                          <DoughnutChart
                            labels={['Food', 'Transport', 'Children', 'Home', 'Other']}
                            data={[40, 10, 15, 25, 10]}
                            colors={['#fcab16', '#08a046', '#c80036', '#0249e8', '#becede']}
                            cutout="70%"
                            height={100}
                          />
                        </div>
                      </div>
                      <div className="col">
                        <p className="mb-2"><span className="avatar avatar-10 rounded-circle bg-red me-1"></span> 12 UI/UX</p>
                        <p className="mb-2"><span className="avatar avatar-10 rounded-circle bg-yellow me-1"></span> 20 Development </p>
                        <p><span className="avatar avatar-10 rounded-circle bg-blue me-1"></span> 14 Business Development</p>
                      </div>
                    </div>
                    <div className="height-160 w-100">
                      <AreaChart
                        data={[10, 20, 15, 25, 18, 30, 22]}
                        labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
                        color="#c80036"
                        height={160}
                        scalesx={true}
                        scalesy={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="row gx-3 mb-3 mb-lg-4">
              <div className="col text-center py-3">
                <h4>All of your <span className="text-gradient">Budget</span> target</h4>
                <p className="text-secondary">Keep your profile with upto date details</p>
              </div>
            </div>

            <div className="row gx-3 gx-lg-4">
              <div className="col-12 col-md-6 col-lg-4">
                {/* targets and progress */}
                <div className="card adminuiux-card position-relative mb-3 mb-lg-4">
                  <div className="coverimg position-absolute end-0 top-0 h-100 w-25 rounded">
                    <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} alt="" />
                  </div>
                  <div className="row gx-3">
                    <div className="col-9">
                      <div className="card adminuiux-card shadow-none">
                        <div className="card-body">
                          <div className="row gx-3">
                            <div className="col-auto">
                              <div className="rounded bg-theme-1 text-white px-3 py-2">
                                <i className="bi bi-building mb-1"></i>
                                <p className="opacity-75 small mb-1">
                                  Annual<br />Income
                                </p>
                                <h6>$2542</h6>
                              </div>
                            </div>
                            <div className="col align-self-center">
                              <p className="text-secondary small mb-0">United States</p>
                              <p>New York</p>
                              <div className="mt-4">
                                <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "5px" } as React.CSSProperties}>
                                  <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                                </div>
                              </div>
                              <p className="small text-secondary">Targeted <span className="float-end">$ 11600</span></p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-3 position-relative">
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
                    <div className="row gx-3">
                      <div className="col-auto">
                        <div className="rounded bg-theme-1 text-white px-3 py-2">
                          <i className="bi bi-bank mb-1"></i>
                          <p className="opacity-75 small mb-1">
                            Assets<br />Income
                          </p>
                          <h6>$2542</h6>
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
                          <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "5px" } as React.CSSProperties}>
                            <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                          </div>
                        </div>
                        <p className="small text-secondary">Targeted Orders<span className="float-end">260</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card adminuiux-card mb-3 mb-lg-4 theme-teal">
                  <div className="card-body">
                    <div className="row gx-3">
                      <div className="col-auto">
                        <div className="rounded bg-theme-1 text-white px-3 py-2">
                          <i className="bi bi-bank mb-1"></i>
                          <p className="opacity-75 small mb-1">
                            Assets<br />Income
                          </p>
                          <h6>$2542</h6>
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
                          <div className="progress height-dynamic mb-1 bg-theme-1-subtle text-theme-1" style={{ "--h-dynamic": "5px" } as React.CSSProperties}>
                            <div className="progress-bar bg-theme-1" role="progressbar" style={{ width: "45% " } as React.CSSProperties} aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}></div>
                          </div>
                        </div>
                        <p className="small text-secondary">Targeted Orders<span className="float-end">260</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="row gx-3 gx-lg-4">
              {/*charts category summary*/}
              <div className="col-12 col-md-6 col-lg-3">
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
                        <p className="small">36.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="avatar avatar-50 rounded-circle">
                          <CircleProgress percentage={85} color="#0d6efd" size={50} fillText={true} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="height-70 mb-1" style={{ margin: "0 -5px" } as React.CSSProperties}>
                      <AreaChart height={70} color="#0d6efd" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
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
                        <p className="small">126.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.15%</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="avatar avatar-50 rounded-circle">
                          <CircleProgress percentage={65} color="#08a046" size={50} fillText={true} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="height-70 mb-1" style={{ margin: "0 -5px" } as React.CSSProperties}>
                      <AreaChart height={70} color="#08a046" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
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
                        <p className="small">141.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>4.13%</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="avatar avatar-50 rounded-circle">
                          <CircleProgress percentage={75} color="#ffc107" size={50} fillText={true} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="height-70 mb-1" style={{ margin: "0 -5px" } as React.CSSProperties}>
                      <AreaChart height={70} color="#ffc107" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-3">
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
                        <p className="small">11.00 <span className="text-green"><i className="bi bi-arrow-up fs-10"></i>3.05%</span></p>
                      </div>
                      <div className="col-auto">
                        <div className="avatar avatar-50 rounded-circle">
                          <CircleProgress percentage={35} color="#dc3545" size={50} fillText={true} />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    <div className="height-70 mb-1" style={{ margin: "0 -5px" } as React.CSSProperties}>
                      <AreaChart height={70} color="#dc3545" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="row gx-3 gx-lg-4">
              {/* Tweet stats card */}
              <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                <div className="card adminuiux-card bg-theme-r-gradient text-white mb-4">
                  <div className="card-header bg-none">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <i className="bi bi-binoculars h5 avatar avatar-40 bg-white-opacity text-white rounded"></i>
                      </div>
                      <div className="col">
                        <h6 className="mb-0">Top Attraction</h6>
                        <p className="opacity-75">This year</p>
                      </div>
                    </div>
                  </div>
                  <div className="card-body pb-0">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto mb-3">
                        <i className="bi bi-twitter h1 avatar avatar-70 bg-cyan rounded mb-0">
                        </i>
                      </div>
                      <div className="col mb-3">
                        <p className="opacity-75 small mb-1">Engaged Audience</p>
                        <h5 className="mb-0">2,545,05</h5>
                        <p className="small">(1.83%)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body pb-0">
                    <div className="row gx-3 align-items-center">
                      <div className="col-4 col-md-3 col-lg-4 col-xl-4 col-xxl-5 mb-3">
                        <figure className="coverimg rounded w-100 height-80 mb-0">
                          <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" className="mw-100" />
                        </figure>
                      </div>
                      <div className="col mb-3">
                        <p className="text-secondary small mb-0">Boosted Post</p>
                        <h5 className="mb-1">2,545,05</h5>
                        <p className="text-secondary small">People Reached</p>
                      </div>
                    </div>
                    <div className="row gx-3">
                      <div className="col mb-3">
                        <p className="text-secondary small mb-0">Likes</p>
                        <h6>65.35 k</h6>
                      </div>
                      <div className="col mb-3">
                        <p className="text-secondary small mb-0">Retweet</p>
                        <h6>12.5 k</h6>
                      </div>
                      <div className="col mb-3">
                        <p className="text-secondary small mb-0">Clicks</p>
                        <h6>85.01 k</h6>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/*charts category summary*/}
              <div className="col-12 col-md-6 col-lg-6 col-xl-4 col-xxl-3">
                <div className="card adminuiux-card mb-3 mb-lg-4">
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
                        <h6>1.8M <small>Connections</small></h6>
                      </div>
                    </div>
                  </div>
                  <div className="card-body pb-0 pt-1">
                    <div className="row gx-3 align-items-center">
                      <div className="col-12 col-sm-6">
                        <div className="height-80 mb-2">
                          <AreaChart height={80} color="#0d6efd" />
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="row gx-2">
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Likes</p>
                            <h6>65.35K</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Shares</p>
                            <h6>12.5K</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Reach</p>
                            <h6>1.75M</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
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
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-header ">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <i className="bi bi-twitter h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-cyan rounded"></i>
                      </div>
                      <div className="col">
                        <div className="row mb-0">
                          <div className="col">
                            <p className="text-secondary small">Twitter</p>
                          </div>
                          <div className="col-auto">
                            <p className="text-green small">2.15%</p>
                          </div>
                        </div>
                        <h6>1.75M <small>Connections</small></h6>
                      </div>
                    </div>
                  </div>
                  <div className="card-body pb-0 pt-1">
                    <div className="row gx-3 align-items-center">
                      <div className="col-12 col-sm-6">
                        <div className="height-80 mb-2">
                          <AreaChart height={80} color="#08a046" />
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="row gx-2">
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Likes</p>
                            <h6>65.35k</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Shares</p>
                            <h6>12.5k</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Reach</p>
                            <h6>1.75m</h6>
                          </div>
                          <div className="col col-sm-6 mb-2">
                            <p className="text-secondary small mb-0">Clicks</p>
                            <h6>85.01k</h6>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="tab-pane fade" id="payments" role="tabpanel" aria-labelledby="payments-tab">
            <div className="row gx-3 align-items-center mb-3">
              <div className="col-auto">
                <i className="bi bi-credit-card h5 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Saved Cards</h6>
                <p className="small text-secondary">Manage your credit cards</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-link btn-sm"><i className="bi bi-plus vm me-2"></i>Add Credit Card</a>
              </div>
            </div>

            {/* Credit cards carousel card */}
            <Swiper
              modules={[Pagination]}
              pagination={{ clickable: true }}
              slidesPerView="auto"
              spaceBetween={10}
              className="swipernav"
            >
              <SwiperSlide className="width-280">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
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
                    <div className="row gx-3">
                      <div className="col">
                        <p className="opacity-50 small mb-1">Expense</p>
                        <h6>1500.00 <small className="text-success">18.0% <i className="bi bi-arrow-up"></i></small></h6>
                      </div>
                      <div className="col-auto text-end">
                        <p className="opacity-50 small mb-1">Limit Remain</p>
                        <h6>13500.00</h6>
                      </div>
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
                </div>
              </SwiperSlide>
              <SwiperSlide className="width-280">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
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
                    <div className="row gx-3">
                      <div className="col">
                        <p className="text-secondary small mb-1">Expense</p>
                        <h6>3650.00 <small className="text-danger">11.0% <i className="bi bi-arrow-down"></i></small></h6>
                      </div>
                      <div className="col-auto text-end">
                        <p className="text-secondary small mb-1">Limit Remain</p>
                        <h6>35500.00</h6>
                      </div>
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
                </div>
              </SwiperSlide>
              <SwiperSlide className="width-280">
                <div className="card adminuiux-card mb-3 mb-lg-4">
                  <div className="card-body">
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
                    <div className="row gx-3">
                      <div className="col">
                        <p className="text-secondary small mb-1">Expense</p>
                        <h6>1500.00 <small className="text-success">18.0 <i className="bi bi-arrow-up"></i></small></h6>
                      </div>
                      <div className="col-auto text-end">
                        <p className="text-secondary small mb-1">Limit Remain</p>
                        <h6>13500.00</h6>
                      </div>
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
                </div>
              </SwiperSlide>
            </Swiper>

          </div>
        </div>

      </div>
    </>
  );
};
export default ProfileAnalytical;
