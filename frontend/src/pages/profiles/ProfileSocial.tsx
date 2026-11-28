import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DateRangePicker from '../../components/DateRangePicker';
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";


const ProfileSocial: React.FC = () => {
  const [galleryIndex, setGalleryIndex] = useState(-1);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };


  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const handleButtonClick1 = () => {
    if (fileInputRef1.current) {
      fileInputRef1.current.click();
    }
  };

  return (
    <>
      {/* page title */}
      <div className="container-fluid py-3">
        <div className="row align-items-center page-title">
          <div className="col col-sm mb-3 mb-sm-0 order-1">
            <h5 className="mb-0">Social Profile</h5>
            <p className="text-secondary small">Social media profile view</p>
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
            <li className="breadcrumb-item bi active" aria-current="page">Social</li>
          </ol>
        </nav>
      </div>

      {/* content */}
      <div className="container mt-3" id="main-content">
        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4 position-relative">
          <div className="position-absolute top-0 end-0 z-index-1 m-3">
            <button className="btn btn-sm btn-theme" onClick={handleButtonClick}><i className="bi bi-camera"></i> Change Cover</button>
            <input type="file" ref={fileInputRef} className="d-none" />
          </div>
          <figure className="coverimg w-100 height-260 mb-0">
            <img src={asset('assets/img/background-image/backgorund-image-11.jpg')} className="mw-100" alt="" />
          </figure>
          <div className="card-body">
            <div className="row gx-3 align-items-start">
              <div className="col-12 col-md-auto text-center position-relative px-3 px-lg-4 mb-3 mb-md-0">
                <div className="avatar avatar-160 coverimg rounded-circle mt--100 shadow-md border-3 border-light overflow-visible">
                  <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                  < div className="position-absolute bottom-0 end-0 m-2 z-index-1 lh-20" >
                    <button className="btn btn-theme btn-square shadow rounded-circle" onClick={handleButtonClick1}><i className="bi bi-camera"></i></button>
                    <input type="file" ref={fileInputRef1} className="d-none" />
                  </div>
                </div>
              </div>
              <div className="col mb-3 mb-lg-0">
                <h2><span className="text-gradient">AdminUIUX</span> <span className="badge bg-theme-1 theme-green rounded vm fw-normal fs-12"><i className="bi bi-check-circle me-1"></i>Active</span></h2>
                <p className="text-secondary"><i className="bi bi-geo-alt me-1"></i>D25, Amalika Empire, DD Street, San Jose, United States</p>
              </div>
              <div className="col-12 col-lg-auto align-self-center">
                <button className="btn btn-outline-theme me-2"><i className="bi bi-plus vm me-2"></i> Follow</button>
                <button className="btn btn-theme"><i className="bi bi-person-plus vm me-2"></i> Add Friend</button>
              </div>
            </div>
          </div>
        </div>

        {/* intro */}
        <div className="card adminuiux-card mb-3 mb-lg-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-person-circle h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">About</h6>
                <p className="text-secondary small">"Love the life, Spread and creativity"</p>
              </div>
              <div className="col-auto">
                <button className="btn btn-sm btn-link"><i className="bi bi-pencil me-1 vm"></i> <span className="d-inline">Edit</span> <span className="d-none d-md-inline">Profile</span></button>
              </div>
            </div>
          </div>
          <div className="card-body gallery pb-0">
            <p className="text-secondary">AdminUX is creative and multipurpose template. You can use it for CRM, Business application, Intranet Application, Portal service and Many more. It comes with unlimited possibilities and 10+ predefined styles which you can also mix up and create new style. Do support and spread a word for us.</p>
            <div className="row gx-3">
              <div className="col-12 col-md-6 col-lg-4">
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-telephone h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Phone</p>
                    <p>+189625256A59863</p>
                  </div>
                </div>
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-envelope h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Email Address</p>
                    <p>information@adminuiux.com</p>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-briefcase h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Working</p>
                    <p>UIUX designer at AdminUIUX</p>
                  </div>
                </div>
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-calendar2-heart h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Birthday</p>
                    <p>1 August 1992</p>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4">
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-gender-ambiguous h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Gender</p>
                    <p>Male</p>
                  </div>
                </div>
                <div className="row gx-3 align-items-center mb-3">
                  <div className="col-auto">
                    <i className="bi bi-heart h5 text-theme-1 mb-0"></i>
                  </div>
                  <div className="col">
                    <p className="text-secondary small mb-1">Social Status</p>
                    <p>Single</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* albums */}
        <div className="card adminuiux-card mb-3 mb-lg-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-journal-album h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Albums</h6>
                <p className="text-secondary small">Click image to see preview</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-sm btn-link">View all</a>
              </div>
            </div>
          </div>
          <div className="card-body pb-0">
            <div className="row gx-3">
              <div className="col-12 col-md-6 col-lg-4 col-xl-3 mb-3">
                <div className="card">
                  <div className="card-header z-index-5">
                    <div className="row gx-3 align-items-center">
                      <div className="col-7">
                        <a className="h6 mb-0 text-truncated d-block style-none">AdminUX</a>
                        <p className="text-secondary small text-truncated d-block">Created on: 28-06-2022</p>
                      </div>
                      <div className="col text-end">
                        <div className="dropdown z-index-1">
                          <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          <ul className="dropdown-menu">
                            <li><a className="dropdown-item" >Action</a></li>
                            <li><a className="dropdown-item" >Another action</a></li>
                            <li><a className="dropdown-item" >Something else here</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <figure className="rounded coverimg height-250 w-100 mb-3">
                      <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" />
                    </figure>
                    <p className="small text-secondary mb-2">Shared with</p>
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="John smith">
                          <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="Anjali Raj">
                          <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="AdminUIUX">
                          <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                        </figure>
                        <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-1">
                          +5
                        </div>
                      </div>
                      <div className="col-auto ms-auto">
                        <div className="btn btn-square rounded-circle btn-link">
                          <i className="bi bi-share"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4 col-xl-3 mb-3">
                <div className="card">
                  <div className="card-header z-index-5">
                    <div className="row gx-3 align-items-center">
                      <div className="col-7">
                        <a className="h6 mb-0 text-truncated d-block style-none">Night Vision</a>
                        <p className="text-secondary small text-truncated d-block">Created on: 28-06-2022</p>
                      </div>
                      <div className="col text-end">
                        <div className="dropdown z-index-1">
                          <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          <ul className="dropdown-menu">
                            <li><a className="dropdown-item" >Action</a></li>
                            <li><a className="dropdown-item" >Another action</a></li>
                            <li><a className="dropdown-item" >Something else here</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <figure className="rounded coverimg height-250 w-100 mb-3">
                      <img src={asset('assets/img/modern-ai-image/peacoke-2.jpg')} alt="" />
                    </figure>
                    <p className="small text-secondary mb-2">Shared with</p>
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="John smith">
                          <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="Anjali Raj">
                          <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="AdminUIUX">
                          <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                        </figure>
                        <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-1">
                          +5
                        </div>
                      </div>
                      <div className="col-auto ms-auto">
                        <div className="btn btn-square rounded-circle btn-link">
                          <i className="bi bi-share"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4 col-xl-3 mb-3">
                <div className="card">
                  <div className="card-header z-index-5">
                    <div className="row gx-3 align-items-center">
                      <div className="col-7">
                        <a className="h6 mb-0 text-truncated d-block style-none">Proud Traveler</a>
                        <p className="text-secondary small text-truncated d-block">Created on: 28-06-2022</p>
                      </div>
                      <div className="col text-end">
                        <div className="dropdown z-index-1">
                          <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          <ul className="dropdown-menu">
                            <li><a className="dropdown-item" >Action</a></li>
                            <li><a className="dropdown-item" >Another action</a></li>
                            <li><a className="dropdown-item" >Something else here</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <figure className="rounded coverimg height-250 w-100 mb-3">
                      <img src={asset('assets/img/modern-ai-image/pet-4.jpg')} alt="" />
                    </figure>
                    <p className="small text-secondary mb-2">Shared with</p>
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="John smith">
                          <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="Anjali Raj">
                          <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="AdminUIUX">
                          <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                        </figure>
                        <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-1">
                          +5
                        </div>
                      </div>
                      <div className="col-auto ms-auto">
                        <div className="btn btn-square rounded-circle btn-link">
                          <i className="bi bi-share"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-6 col-lg-4 col-xl-3 mb-3">
                <div className="card">
                  <div className="card-header z-index-5">
                    <div className="row gx-3 align-items-center">
                      <div className="col-7">
                        <a className="h6 mb-0 text-truncated d-block style-none">AK Trips</a>
                        <p className="text-secondary small text-truncated d-block">Created on: 28-06-2022</p>
                      </div>
                      <div className="col text-end">
                        <div className="dropdown z-index-1">
                          <button className="btn btn-square btn-link dropdown-toggle no-caret" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                          <ul className="dropdown-menu">
                            <li><a className="dropdown-item" >Action</a></li>
                            <li><a className="dropdown-item" >Another action</a></li>
                            <li><a className="dropdown-item" >Something else here</a></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body">
                    <figure className="rounded coverimg height-250 w-100 mb-3">
                      <img src={asset('assets/img/modern-ai-image/tree-8.jpg')} alt="" />
                    </figure>
                    <p className="small text-secondary mb-2">Shared with</p>
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="John smith">
                          <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="Anjali Raj">
                          <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                        </figure>
                        <figure className="avatar avatar-40 rounded-circle coverimg me-1" data-bs-toggle="tooltip" title="AdminUIUX">
                          <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                        </figure>
                        <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-1">
                          +5
                        </div>
                      </div>
                      <div className="col-auto ms-auto">
                        <div className="btn btn-square rounded-circle btn-link">
                          <i className="bi bi-share"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent photos view */}
        <div className="card adminuiux-card overflow-hidden theme-purple mb-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-image h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Photos</h6>
                <p className="text-secondary small">Click image to see preview</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-sm btn-link">View all</a>
              </div>
            </div>
          </div>
          <div className="card-body">
            <div className="row gx-2 h-100">
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 height-300 py-1 position-relative overflow-hidden">
                <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(0)} style={{ cursor: 'pointer' }}>
                  <img src={asset('assets/img/modern-ai-image/tree-2.jpg')} className="mw-100" alt="" title="Love unconditional when it comes to your own" />
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 h-300">
                <div className="row gx-2 h-100">
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(1)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} className="mw-100" alt="" title="Your business your strength" />
                    </div>
                  </div>
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(2)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/lion-2.jpg')} className="mw-100" alt="" title="Beautiful background image" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 height-300 py-1 position-relative overflow-hidden">
                <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(3)} style={{ cursor: 'pointer' }}>
                  <img src={asset('assets/img/modern-ai-image/image-10.jpg')} className="mw-100" alt="" title="Love unconditional when it comes to your own" />
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 h-300">
                <div className="row gx-2 h-100">
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(4)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/bus-3.jpg')} className="mw-100" alt="" title="Your business your strength" />
                    </div>
                  </div>
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(5)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/user-1.jpg')} className="mw-100" alt="" title="Beautiful background image" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 h-300">
                <div className="row gx-2 h-100">
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(6)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/tree-6.jpg')} className="mw-100" alt="" title="Your business your strength" />
                    </div>
                  </div>
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(7)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} className="mw-100" alt="" title="Beautiful background image" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 height-300 py-1 position-relative overflow-hidden">
                <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(8)} style={{ cursor: 'pointer' }}>
                  <img src={asset('assets/img/modern-ai-image/user-3.jpg')} className="mw-100" alt="" title="Love unconditional when it comes to your own" />
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 h-300">
                <div className="row gx-2 h-100">
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(9)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/user-5.jpg')} className="mw-100" alt="" title="Your business your strength" />
                    </div>
                  </div>
                  <div className="col-12 h-50 py-1 position-relative overflow-hidden">
                    <div className="coverimg d-block w-100 h-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(10)} style={{ cursor: 'pointer' }}>
                      <img src={asset('assets/img/modern-ai-image/user5-kid.jpg')} className="mw-100" alt="" title="Beautiful background image" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-3 height-300 py-1 position-relative overflow-hidden">
                <div className="coverimg d-block h-100 w-100 start-0 top-0 m-0" onClick={() => setGalleryIndex(11)} style={{ cursor: 'pointer' }}>
                  <img src={asset('assets/img/modern-ai-image/taxi-1.jpg')} className="mw-100" alt="" title="Love unconditional when it comes to your own" />
                </div>
              </div>
            </div>
          </div>
          <Lightbox
            open={galleryIndex >= 0}
            index={galleryIndex}
            close={() => setGalleryIndex(-1)}
            plugins={[Captions]}
            slides={[
              { src: "assets/img/modern-ai-image/tree-2.jpg", title: "Love unconditional when it comes to your own" },
              { src: "assets/img/modern-ai-image/user-1-kid.jpg", title: "Your business your strength" },
              { src: "assets/img/modern-ai-image/lion-2.jpg", title: "Beautiful background image" },
              { src: "assets/img/modern-ai-image/image-10.jpg", title: "Love unconditional when it comes to your own" },
              { src: "assets/img/modern-ai-image/bus-3.jpg", title: "Your business your strength" },
              { src: "assets/img/modern-ai-image/user-1.jpg", title: "Beautiful background image" },
              { src: "assets/img/modern-ai-image/tree-6.jpg", title: "Your business your strength" },
              { src: "assets/img/modern-ai-image/tree-4.jpg", title: "Beautiful background image" },
              { src: "assets/img/modern-ai-image/user-3.jpg", title: "Love unconditional when it comes to your own" },
              { src: "assets/img/modern-ai-image/user-5.jpg", title: "Your business your strength" },
              { src: "assets/img/modern-ai-image/user5-kid.jpg", title: "Beautiful background image" },
              { src: "assets/img/modern-ai-image/taxi-1.jpg", title: "Love unconditional when it comes to your own" },
            ]}
          />
        </div>

        {/* friends list */}
        <div className="card adminuiux-card mb-3 mb-lg-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-people h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Friends</h6>
                <p className="text-secondary small">1256 Friends <small>(25 Common)</small></p>
              </div>
              <div className="col-auto">
                <button className="btn btn-sm btn-theme"><i className="bi bi-plus-lg me-1 vm"></i> <span className="d-inline">Invite</span> <span className="d-none d-md-inline">Friend</span></button>
                <a className="btn btn-sm btn-link">View all</a>
              </div>
            </div>
          </div>
          <div className="card-body pb-0">
            <div className="row gx-3">
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-6.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Aditi Johnson</h6>
                        <p>London, UK</p>
                        <p className="text-secondary small">12 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-4.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Steven Thomson</h6>
                        <p>New York, USA</p>
                        <p className="text-secondary small">2 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-3.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Nicky Lambaa</h6>
                        <p>Wembley, UK</p>
                        <p className="text-secondary small">3 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-2.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Shrivally</h6>
                        <p>Amsterdam, NL</p>
                        <p className="text-secondary small">12 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-1.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Max Doe</h6>
                        <p>London, UK</p>
                        <p className="text-secondary small">25 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-8.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Aditi Johnson</h6>
                        <p>London, UK</p>
                        <p className="text-secondary small">12 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-7.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Aditi Johnson</h6>
                        <p>London, UK</p>
                        <p className="text-secondary small">12 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-7-kid.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Preeti Dwivedi</h6>
                        <p>Kashi, IN</p>
                        <p className="text-secondary small">0 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 align-items-center">
                      <div className="col-auto">
                        <div className="avatar avatar-80 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/user-1-kid.jpg')} alt="" className="w-100" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <h6 className="text-truncated mb-0">Aditi Johnson</h6>
                        <p>London, UK</p>
                        <p className="text-secondary small">12 Mutual Friend</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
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
            </div>
          </div>
        </div>

        {/* Movies like */}
        <div className="card adminuiux-card mb-3 mb-lg-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-collection-play h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-red rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Favorite Movies </h6>
                <p className="text-secondary small">All about choices and likes</p>
              </div>
              <div className="col-auto">
                <a className="btn btn-sm btn-link">View all</a>
              </div>
            </div>
          </div>
          <div className="card-body pb-0">
            <div className="row gx-3">
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/lion-1.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Sci-fi</p>
                <h6>Lion Monk</h6>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/kids-2.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Family</p>
                <h6>Gate of Galaxy</h6>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/tree-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Action</p>
                <h6>Red Blood</h6>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/pet-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Sci-fi</p>
                <h6>Kitty Move</h6>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/image-1.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Family</p>
                <h6>Dolphin Life</h6>
              </div>
              <div className="col-6 col-md-4 col-lg-3 col-xl-2 mb-3 mb-lg-4">
                <div className="card adminuiux-card text-white height-250 overflow-hidden mb-3">
                  <div className="coverimg position-absolute end-0 top-0 w-100 h-100">
                    <img src={asset('assets/img/modern-ai-image/tree-8.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                  </div>
                </div>
                <p className="opacity-75 small mb-1">Action</p>
                <h6>Future Here</h6>
              </div>
            </div>
          </div>
        </div>

        {/* Events */}
        <div className="card adminuiux-card mb-3 mb-lg-4">
          <div className="card-header">
            <div className="row gx-3 align-items-center">
              <div className="col-auto">
                <i className="bi bi-calendar-event h5 me-1 avatar avatar-40 bg-theme-1-subtle text-theme-1 theme-green rounded me-2"></i>
              </div>
              <div className="col">
                <h6 className="mb-0">Events </h6>
                <p className="text-secondary small">All attending events </p>
              </div>
              <div className="col-auto">
                <a className="btn btn-sm btn-link">View all</a>
              </div>
            </div>
          </div>
          <div className="card-body pb-0">
            <div className="row gx-3">
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3">
                      <div className="col-auto">
                        <div className="avatar avatar-100 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/image-2.jpg')} alt="" className="w-100" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <p className="text-secondary small">12 August 2022</p>
                        <a className="style-none">
                          <h6 className="mb-0">The Global Hack</h6>
                        </a>
                        <p className="small mb-1">Event by Dropshipping station</p>
                        <p className="text-secondary small">3 Friends are attending</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
                        <div className="dropdown d-inline-block">
                          <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots-vertical"></i>
                          </a>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li><a className="dropdown-item" >Invite</a></li>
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3">
                      <div className="col-auto">
                        <div className="avatar avatar-100 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/peacoke-2.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <p className="text-secondary small">10 September 2022</p>
                        <a className="style-none">
                          <h6 className="mb-0">Do what you love to do!</h6>
                        </a>
                        <p className="small mb-1">Event by <b>Keep this private</b></p>
                        <p className="text-secondary small">4 Friends are attending</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
                        <div className="dropdown d-inline-block">
                          <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots-vertical"></i>
                          </a>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li><a className="dropdown-item" >Invite</a></li>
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
              <div className="col-12 col-md-6 col-lg-4">
                <div className="card mb-3">
                  <div className="card-body">
                    <div className="row gx-3 ">
                      <div className="col-auto">
                        <div className="avatar avatar-100 overflow-hidden rounded">
                          <figure className="h-100 w-100 coverimg">
                            <img src={asset('assets/img/modern-ai-image/flamingo-2.jpg')} alt="" />
                          </figure>
                        </div>
                      </div>
                      <div className="col">
                        <p className="text-secondary small">25 May 2022</p>
                        <a className="style-none">
                          <h6 className="mb-0">Art doesn't mean just money</h6>
                        </a>
                        <p className="small mb-1">Event by <b>Spread Love</b></p>
                        <p className="text-secondary small">4 Friends are attending</p>
                      </div>
                      <div className="col-auto d-none d-sm-block">
                        <div className="dropdown d-inline-block">
                          <a className="text-secondary no-caret" data-bs-toggle="dropdown" aria-expanded="false" data-bs-display="static" role="button">
                            <i className="bi bi-three-dots-vertical"></i>
                          </a>
                          <ul className="dropdown-menu dropdown-menu-end">
                            <li><a className="dropdown-item" >Invite</a></li>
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
            </div>
          </div>
        </div>

      </div >
    </>
  );
};
export default ProfileSocial;
