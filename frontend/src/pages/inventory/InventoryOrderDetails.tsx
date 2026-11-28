// Inventory pages
import React from 'react';
import DateRangePicker from '../../components/DateRangePicker';
import { Link } from 'react-router-dom';
const InventoryOrderDetails: React.FC = () => {
    return (
        <>
            {/* page title */}
            <div className="container-fluid py-3">
                <div className="row align-items-center page-title">
                    <div className="col col-sm mb-3 mb-sm-0 order-1">
                        <h5 className="mb-0">Order Details #ODR115560</h5>
                        <p className="text-secondary small">15 March 2025 06:15:00 AM from Cart</p>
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
                        <li className="breadcrumb-item bi"><Link to="/app/inventory-dashboard">Inventory</Link></li>
                        <li className="breadcrumb-item bi"><Link to="/app/inventory-orders">Orders</Link></li>
                        <li className="breadcrumb-item bi active" aria-current="page">Order Details</li>
                    </ol>
                </nav>
            </div>

            {/* content */}
            <div className="container mt-3" id="main-content">

                <div className="row gx-3 gx-lg-4">
                    <div className="col-12 col-lg-8 col-xxl-9">
                        <div className="row gx-3 gx-lg-4">
                            <div className="col-12 col-xl-8">
                                {/* customer */}
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <div className="row gx-3 align-items-center flex-nowrap mb-3">
                                            <div className="col-auto">
                                                <div className="avatar avatar-50 rounded bg-theme-1-subtle text-theme-1 theme-blue">
                                                    <h5 className="fw-normal">RS</h5>
                                                </div>
                                            </div>
                                            <div className="col maxwidth-200">
                                                <h5 className="mb-0 text-truncated">Roy Smith</h5>
                                                <p className="small text-secondary">Prime Customer</p>
                                            </div>
                                        </div>
                                        <div className="row gx-3 gx-lg-4">
                                            <div className="col-12 col-md-6">
                                                <p className="text-secondary mb-2"><i className="bi bi-cake"></i> 28 Jan 2001, 24 years</p>
                                                <p className="text-secondary mb-2"><i className="bi bi-gender-male"></i> Male</p>
                                            </div>
                                            <div className="col-12 col-md-6">
                                                <p className="text-secondary mb-2"><i className="bi bi-envelope"></i> roy@testgmail.com</p>
                                                <p className="text-secondary mb-2"><i className="bi bi-whatsapp"></i> +820 58023O554A1</p>
                                            </div>
                                        </div>
                                        <button className="btn btn-link"><i className="bi bi-pencil"></i> Edit Customer</button>
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-xl-4">
                                {/* address */}
                                <div className="card adminuiux-card mb-3 mb-lg-4">
                                    <div className="card-body">
                                        <h6 className="mb-3">Shipping Address</h6>
                                        <p className="text-secondary">Test data 103909 Witamer CR, Niagara Falls, NY 14305,<br />United States</p>
                                        <button className="btn btn-link"><i className="bi bi-pencil"></i> Edit Address</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* order items*/}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h6 className="mb-3">Order (7 Items)</h6>
                                <ul className="list-group adminuiux-list-group mb-0">
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-5.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                                </figure>
                                            </div>
                                            <div className="col-9 col-md-5">
                                                <p className="mb-0 text-truncated">MSSI Laptop demo image</p>
                                                <p className="small text-secondary">ID: RT15246630</p>
                                            </div>
                                            <div className="col col-md-auto ms-md-auto mt-3 mt-md-0">
                                                <div className="row gx-2 increamenter">
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-remove">-</button></div>
                                                    <div className="col-auto"><input type="number" className="form-control form-control-sm text-center width-50 increamenter-value" placeholder="" value="1" /></div>
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-add">+</button></div>
                                                </div>
                                            </div>
                                            <div className="col-auto text-end mt-3 mt-md-0">
                                                <h6 className="mb-0">$ 65.00</h6>
                                                <p className="small text-secondary">1 Item</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-2.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                                </figure>
                                            </div>
                                            <div className="col-9 col-md-5">
                                                <p className="mb-0 text-truncated">LeanTime Wrist Watch for Man</p>
                                                <p className="small text-secondary">ID: RT152461850</p>
                                            </div>
                                            <div className="col col-md-auto ms-md-auto mt-3 mt-md-0">
                                                <div className="row gx-2 increamenter">
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-remove">-</button></div>
                                                    <div className="col-auto"><input type="number" className="form-control form-control-sm text-center width-50 increamenter-value" placeholder="" value="1" /></div>
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-add">+</button></div>
                                                </div>
                                            </div>
                                            <div className="col-auto text-end mt-3 mt-md-0">
                                                <h6 className="mb-0">$ 55.00</h6>
                                                <p className="small text-secondary">1 Item</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-3.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                                </figure>
                                            </div>
                                            <div className="col-9 col-md-5">
                                                <p className="mb-0 text-truncated">Purfura Perfume Solid Man</p>
                                                <p className="small text-secondary">ID: RT15249630</p>
                                            </div>
                                            <div className="col col-md-auto ms-md-auto mt-3 mt-md-0">
                                                <div className="row gx-2 increamenter">
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-remove">-</button></div>
                                                    <div className="col-auto"><input type="number" className="form-control form-control-sm text-center width-50 increamenter-value" placeholder="" value="3" /></div>
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-add">+</button></div>
                                                </div>
                                            </div>
                                            <div className="col-auto text-end mt-3 mt-md-0">
                                                <h6 className="mb-0">$ 48.00</h6>
                                                <p className="small text-secondary">3 Item</p>
                                            </div>
                                        </div>
                                    </li>
                                    <li className="list-group-item px-2">
                                        <div className="row gx-3 align-items-center">
                                            <div className="col-auto">
                                                <figure className="avatar avatar-50 coverimg rounded">
                                                    <img src={asset('assets/img/adminux/product-4.jpg')} alt="" style={{ display: 'none' } as React.CSSProperties} />
                                                </figure>
                                            </div>
                                            <div className="col-9 col-md-5">
                                                <p className="mb-0 text-truncated">Heat Heater for Room</p>
                                                <p className="small text-secondary">ID: RT15246745</p>
                                            </div>
                                            <div className="col col-md-auto ms-md-auto mt-3 mt-md-0">
                                                <div className="row gx-2 increamenter">
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-remove">-</button></div>
                                                    <div className="col-auto"><input type="number" className="form-control form-control-sm text-center width-50 increamenter-value" placeholder="" value="3" /></div>
                                                    <div className="col-auto"><button className="btn btn-sm btn-square btn-theme rounded-circle increamenter-add">+</button></div>
                                                </div>
                                            </div>
                                            <div className="col-auto text-end mt-3 mt-md-0">
                                                <h6 className="mb-0">$ 63.00</h6>
                                                <p className="small text-secondary">3 Item</p>
                                            </div>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* order status */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h6 className="mb-3">Order Status</h6>
                                <ul className="progress-stepbar mb-3 mb-4">
                                    <li className="completed"><span>Order Placed</span></li>
                                    <li className="stop"><span>Accepted</span></li>
                                    <li className=""><span>Ready to Ship</span></li>
                                    <li className=" "><span>Shipped</span></li>
                                    <li><span>Delivered</span></li>
                                </ul>
                                <div className="table-responsive mb-3">
                                    <table className="table dataTable">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th>Updated by</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>26 March 2025 8:00 am</td>
                                                <td>Order Placed</td>
                                                <td>Customer</td>
                                            </tr>
                                            <tr>
                                                <td>26 March 2025 12:00 pm</td>
                                                <td>Order Accepted</td>
                                                <td>Store Owner</td>
                                            </tr>
                                            <tr>
                                                <td>27 March 2025 9:30 am</td>
                                                <td>Ready to Ship</td>
                                                <td>Distributer</td>
                                            </tr>
                                            <tr>
                                                <td>28 March 2025 9:00 pm</td>
                                                <td>Shipping Initiated</td>
                                                <td>Delivery Partner</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div className="row gx-3">
                                    <div className="col">
                                        <button className="btn btn-theme"><i className="bi bi-truck"></i> Ready to Ship</button>
                                    </div>
                                    <div className="col-auto">
                                        <button className="btn btn-link theme-red"><i className="bi bi-arrow-return-left"></i> Return</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* google map */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h6 className="mb-2">Shipment Tracking</h6>
                                <p className="text-secondary mb-1">Item pickup scheduled with Delhivaari courier service. Tracking Code: ROK#554623324 </p>
                                <p className="text-secondary">Tentative timeline for delivery is 3 days on 20 March 2025 </p>
                                <iframe src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d788.4385190507815!2d-122.4278138198206!3d37.772364180178094!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1712990839970!5m2!1sen!2sin" allowFullScreen={true} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="w-100 height-200 border-0 rounded mb-3"></iframe>
                                < button className="btn btn-theme" > <i className="bi bi-qr-code"></i> Send Tracking Code</button>
                            </div>
                        </div>
                    </div>
                    <div className="col-12 col-lg-4 col-xxl-3">

                        {/* payment */}
                        <div className="card adminuiux-card mb-3 mb-lg-4">
                            <div className="card-body">
                                <h4 className="mb-1">$261.00</h4>
                                <p><span className="badge badge-light text-bg-success">Paid</span></p>

                                <div className="row gx-3 mb-2">
                                    <div className="col">Sub Total</div>
                                    <div className="col-auto">$ 270.00</div>
                                </div>
                                <div className="row gx-3 mb-2">
                                    <div className="col">Discount</div>
                                    <div className="col-auto">$ 10.00</div>
                                </div>
                                <div className="row gx-3 mb-2">
                                    <div className="col">Shipping Charge</div>
                                    <div className="col-auto">FREE</div>
                                </div>
                                <div className="row gx-3 mb-3 mb-lg-4">
                                    <div className="col">Gift Packaging</div>
                                    <div className="col-auto">00.00</div>
                                </div>

                                <h6 className="mb-3">Payment details</h6>
                                <p className="text-secondary mb-2">Net Banking:</p>
                                <p className="text-secondary mb-2">AmericaSpice Bank</p>
                                <p className="text-secondary mb-2">A/C No.: 200525XXXXXX5524</p>
                                <p className="text-secondary text-truncated mb-2">Transaction.: FGDFG44G56G4D1G65G4DSG1S6G4G1SGS6G1S</p>
                                <p className=""><span className="badge badge-sm badge-light text-bg-theme-1 theme-blue">Received</span></p>

                                <button className="btn btn-theme theme-green"><i className="bi bi-whatsapp"></i> Invoice</button>
                                <button className="btn btn-light mx-1"><i className="bi bi-envelope"></i> Invoice</button>
                            </div>
                        </div>

                        {/* chat */}
                        <div className="card adminuiux-card overflow-hidden mb-3 mb-lg-4">
                            <div className="card-body overflow-auto height-dynamic" style={{ "--h-dynamic": "400px" } as React.CSSProperties}>
                                <div className="chat-list">
                                    <div className="collapse" id="searchchat">
                                        <div className="mb-3">
                                            <div className="input-group"><input type="search" className="form-control" placeholder="Search in chat... " /> <button className="btn btn-square btn-theme theme-red" data-bs-toggle="collapse" data-bs-target="#searchchat"><i className="bi bi-x"></i></button></div>
                                        </div>
                                    </div>
                                    <div className="row no-margin left-chat">
                                        <div className="col-12">
                                            <div className="chat-block">
                                                <div className="row gx-3">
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
                                                <div className="row gx-3">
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
                                            <div className="alert alert-light small mx-auto py-1 mb-3">26 November 2024</div>
                                        </div>
                                    </div>
                                    <div className="row no-margin left-chat">
                                        <div className="col-12">
                                            <div className="chat-block">
                                                <div className="row gx-3">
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
                                                <div className="row gx-3">
                                                    <div className="col">
                                                        <div className="position-relative mb-2 figure">
                                                            <div className="position-absolute end-0 top-0">
                                                                <button className="btn btn-square btn-theme m-2"><i className="bi bi-download"></i></button>
                                                            </div>
                                                            <img src={asset('assets/img/adminux/product-1.jpg')} alt="" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row no-margin right-chat">
                                        <div className="col-12">
                                            <div className="chat-block">
                                                <div className="row gx-3">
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
                                            <div className="alert alert-light mx-auto py-1 mb-3 small">27 November 2024</div>
                                        </div>
                                    </div>
                                    <div className="row no-margin left-chat first">
                                        <div className="col-12">
                                            <div className="chat-block">
                                                <div className="row gx-3">
                                                    <div className="col">
                                                        <p className="small mb-2"><a className="style-none">Ms. Jully CTO</a></p>
                                                        <div className="position-relative figure">
                                                            <video src="https://adminuiux.com/adminuiux/adminuiux.mp4" preload="none" className="mb-0"></video>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row no-margin left-chat">
                                        <div className="col-12">
                                            <div className="chat-block">
                                                <div className="row gx-3">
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
                                                <div className="row gx-3">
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
                            </div>
                            <div className="card-footer bg-none">
                                <div className="input-group">
                                    <button className="btn btn-square btn-link rounded-circle"><i className="bi bi-paperclip"></i></button>
                                    <input className="form-control border-0 rounded mx-2" placeholder="Type your message... " />
                                    <button className="btn btn-square btn-link rounded-circle" type="button"><i className="bi bi-send"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div >
        </>
    )
};
export default InventoryOrderDetails;

