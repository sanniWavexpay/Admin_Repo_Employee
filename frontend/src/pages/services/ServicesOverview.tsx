import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { UTILITY_CATEGORIES, getAllUtilityServices, ServiceCategory } from '../../data/utilityServices';

const ServicesOverview: React.FC = () => {
  const allServices = getAllUtilityServices();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'ALL') return allServices;
    return allServices.filter(s => s.categoryId === selectedCategory);
  }, [allServices, selectedCategory]);

  return (
    <>
      {/* Page Header */}
      <div className="container-fluid py-3">
        <div className="row align-items-center page-title gx-3">
          <div className="col-12 col-md mb-3 mb-md-0">
            <div className="d-flex align-items-center">
              <div className="avatar avatar-50 rounded-circle bg-theme-1-subtle text-theme-1 me-3 d-flex align-items-center justify-content-center shadow-sm">
                <i className="bi bi-grid-fill fs-4"></i>
              </div>
              <div>
                <div className="d-flex align-items-center gap-2">
                  <h4 className="mb-0 fw-bold">Recharge & Bill Payments Hub</h4>
                  <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2">
                    BBPS Integrated
                  </span>
                </div>
                <p className="text-secondary small mb-0">
                  Central administration for Recharges, Utilities, Municipal, FASTag, Insurance & Challan Services
                </p>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-auto d-flex gap-2 flex-wrap">
            <Link to="/app/services/mobile-recharge" className="btn btn-theme btn-sm rounded-pill px-3 shadow-sm">
              <i className="bi bi-phone me-1"></i> Mobile Recharge
            </Link>
            <Link to="/app/services/electricity-bill" className="btn btn-outline-theme btn-sm rounded-pill px-3 shadow-sm">
              <i className="bi bi-lightbulb me-1"></i> Electricity Bill
            </Link>
          </div>
        </div>

        {/* Breadcrumb Navigation */}
        <nav aria-label="breadcrumb" className="breadcrumb-theme mt-3 rounded">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item bi">
              <Link to="/app/finance-dashboard">
                <i className="bi bi-house-door me-1"></i> Dashboard
              </Link>
            </li>
            <li className="breadcrumb-item bi active fw-semibold" aria-current="page">Recharge & Utilities</li>
          </ol>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="container-fluid mt-2" id="main-content">
        {/* Top 4 KPI Metrics - Perfectly Equal Height */}
        <div className="row g-3 mb-4">
          {/* Card 1 */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center gx-3 mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-theme-1-subtle text-theme-1 d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-currency-rupee fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Daily Processed Volume</span>
                    <h5 className="mb-0 fw-bold">₹18,65,420</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-success fw-semibold">
                    <i className="bi bi-arrow-up-right me-1"></i>+15.2% Today
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-green">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center gx-3 mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-check2-circle fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Success Delivery Ratio</span>
                    <h5 className="mb-0 fw-bold text-success">99.4%</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-secondary">
                    Across 11 Services
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-yellow">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center gx-3 mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-warning-subtle text-warning d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-clock-history fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Queue In-Flight</span>
                    <h5 className="mb-0 fw-bold text-warning">38 Pending</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-success fw-semibold">
                    <i className="bi bi-shield-check me-1"></i>Auto-retry active
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4 */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-purple">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center gx-3 mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-purple-subtle text-purple d-flex align-items-center justify-content-center me-3 flex-shrink-0" style={{ backgroundColor: 'rgba(111, 66, 193, 0.1)', color: '#6f42c1' }}>
                    <i className="bi bi-cash-stack fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Net Admin Margin</span>
                    <h5 className="mb-0 fw-bold">₹36,890</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-success fw-semibold">
                    <i className="bi bi-check-circle me-1"></i>Settled Real-time
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Pills Bar */}
        <div className="card adminuiux-card border-0 shadow-sm mb-4">
          <div className="card-body py-3 px-3 px-lg-4">
            <div className="row align-items-center">
              <div className="col-12 col-md mb-2 mb-md-0">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="small fw-bold text-secondary me-2">
                    <i className="bi bi-filter me-1"></i> Filter Category:
                  </span>
                  <button 
                    className={`btn btn-sm rounded-pill px-3 ${selectedCategory === 'ALL' ? 'btn-theme' : 'btn-light'}`}
                    onClick={() => setSelectedCategory('ALL')}
                  >
                    All Services ({allServices.length})
                  </button>
                  {UTILITY_CATEGORIES.map(cat => (
                    <button 
                      key={cat.id}
                      className={`btn btn-sm rounded-pill px-3 ${selectedCategory === cat.id ? 'btn-theme' : 'btn-light'}`}
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      <i className={`bi ${cat.icon} me-1`}></i>
                      {cat.name} ({cat.services.length})
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-12 col-md-auto small text-secondary">
                Showing <strong className="text-dark">{filteredServices.length}</strong> of <strong className="text-dark">{allServices.length}</strong> Services
              </div>
            </div>
          </div>
        </div>

        {/* 11 Active Service Modules - Uniform Equal Height Grid */}
        <div className="mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h5 className="fw-bold mb-0">Active Service Modules ({filteredServices.length})</h5>
              <p className="text-secondary small mb-0">Select any service to manage consumer transactions, operators, and audit logs</p>
            </div>
          </div>

          <div className="row g-3 row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4">
            {filteredServices.map((svc) => (
              <div key={svc.id} className="col">
                <div className={`card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card ${svc.themeColor}`}>
                  <div className="card-body p-3 p-lg-4">
                    {/* Card Top: Category Badge and Indicator */}
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="badge bg-light text-secondary border rounded-pill px-2 py-1 small" style={{ fontSize: '0.7rem' }}>
                        {svc.category}
                      </span>
                      <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1" style={{ fontSize: '0.65rem' }}>
                        <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.45rem' }}></i> Live
                      </span>
                    </div>

                    {/* Icon & Title */}
                    <div className="d-flex align-items-center mb-3">
                      <div className="avatar avatar-45 rounded-circle bg-theme-1-subtle text-theme-1 d-flex align-items-center justify-content-center me-3 flex-shrink-0 shadow-sm">
                        <i className={`bi ${svc.icon} fs-4`}></i>
                      </div>
                      <div className="overflow-hidden">
                        <h6 className="fw-bold mb-0 text-truncate text-dark">{svc.name}</h6>
                        <small className="text-secondary text-truncate d-block" style={{ fontSize: '0.72rem' }}>
                          {svc.operators[0]} & more
                        </small>
                      </div>
                    </div>

                    {/* Description - Fixed 2 Lines */}
                    <p className="text-secondary small line-clamp-2 mb-3" style={{ fontSize: '0.8rem', minHeight: '38px' }}>
                      {svc.description}
                    </p>

                    {/* Meta Info Badges */}
                    <div className="d-flex align-items-center justify-content-between mb-3 gap-1">
                      <span className="badge bg-light text-dark border px-2 py-1">
                        <i className="bi bi-buildings me-1 text-secondary"></i>
                        {svc.operators.length} Providers
                      </span>
                      <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                        <i className="bi bi-percent me-1"></i>
                        {svc.commissionRate}% Margin
                      </span>
                    </div>

                    {/* Action Button - Pinned to bottom */}
                    <div className="mt-auto pt-2 border-top">
                      <Link 
                        to={`/app/services/${svc.id}`}
                        className="btn btn-outline-theme btn-sm w-100 rounded-pill d-flex align-items-center justify-content-center gap-1 shadow-sm"
                      >
                        <span>Manage & Dispatch</span>
                        <i className="bi bi-arrow-right-short fs-6"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Central Switch & Gateways Health - Equal Height Cards */}
        <div className="card adminuiux-card border-0 shadow-sm mb-4">
          <div className="card-header bg-transparent border-bottom py-3">
            <h6 className="fw-bold mb-0">
              <i className="bi bi-shield-check text-success me-2"></i> National Switch & Gateway Network Health
            </h6>
          </div>
          <div className="card-body p-3 p-lg-4">
            <div className="row g-3 text-center">
              <div className="col-6 col-md-3">
                <div className="p-3 border rounded-3 bg-light bg-opacity-50 h-100 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center justify-content-center mb-1">
                    <span className="badge bg-success rounded-circle p-1 me-1"></span>
                    <strong className="small">BBPS Central Switch</strong>
                  </div>
                  <small className="text-success fw-semibold">99.98% Live</small>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 border rounded-3 bg-light bg-opacity-50 h-100 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center justify-content-center mb-1">
                    <span className="badge bg-success rounded-circle p-1 me-1"></span>
                    <strong className="small">NETC FASTag Gateway</strong>
                  </div>
                  <small className="text-success fw-semibold">Instant Sync</small>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 border rounded-3 bg-light bg-opacity-50 h-100 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center justify-content-center mb-1">
                    <span className="badge bg-success rounded-circle p-1 me-1"></span>
                    <strong className="small">Telecom Circle Switch</strong>
                  </div>
                  <small className="text-success fw-semibold">Direct API Connected</small>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="p-3 border rounded-3 bg-light bg-opacity-50 h-100 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center justify-content-center mb-1">
                    <span className="badge bg-success rounded-circle p-1 me-1"></span>
                    <strong className="small">E-Challan Police Portal</strong>
                  </div>
                  <small className="text-success fw-semibold">Active & Responsive</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ServicesOverview;
