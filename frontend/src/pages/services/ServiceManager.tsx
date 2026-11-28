import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUtilityServiceById, getAllUtilityServices, UTILITY_CATEGORIES } from '../../data/utilityServices';
import { generateMockTransactions, TransactionItem } from '../../data/mockTransactions';

const ServiceManager: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const activeServiceId = serviceId || 'mobile-recharge';
  const service = getUtilityServiceById(activeServiceId) || getAllUtilityServices()[0];

  // Transactions state
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [selectedTxnIds, setSelectedTxnIds] = useState<string[]>([]);
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [operatorFilter, setOperatorFilter] = useState('ALL');
  const [paymentModeFilter, setPaymentModeFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState<'ALL' | 'Success' | 'Processing' | 'Failed'>('ALL');
  
  // Modal states
  const [viewingTxn, setViewingTxn] = useState<TransactionItem | null>(null);
  const [isNewTxnModalOpen, setIsNewTxnModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New transaction form state
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newIdentifier, setNewIdentifier] = useState('');
  const [newOperator, setNewOperator] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newPaymentMode, setNewPaymentMode] = useState<'UPI' | 'NetBanking' | 'DebitCard' | 'Wallet'>('UPI');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Initialize transactions whenever service changes
  useEffect(() => {
    const list = generateMockTransactions(service.id, service.operators, service.numberPrefix, service.commissionRate);
    setTransactions(list);
    setSelectedTxnIds([]);
    setSearchQuery('');
    setStatusFilter('ALL');
    setOperatorFilter('ALL');
    setPaymentModeFilter('ALL');
    setActiveTab('ALL');
    setCurrentPage(1);
    setNewOperator(service.operators[0] || '');
  }, [service.id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (activeTab!== 'ALL' && t.status!== activeTab) {
        return false;
      }
      if (statusFilter!== 'ALL' && t.status!== statusFilter) {
        return false;
      }
      if (operatorFilter!== 'ALL' && t.operator!== operatorFilter) {
        return false;
      }
      if (paymentModeFilter!== 'ALL' && t.paymentMode!== paymentModeFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = t.id.toLowerCase().includes(q);
        const matchRef = t.refId.toLowerCase().includes(q);
        const matchName = t.customerName.toLowerCase().includes(q);
        const matchIdent = t.customerIdentifier.toLowerCase().includes(q);
        const matchOp = t.operator.toLowerCase().includes(q);
        if (!matchId &&!matchRef &&!matchName &&!matchIdent &&!matchOp) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, activeTab, statusFilter, operatorFilter, paymentModeFilter, searchQuery]);

  // Pagination slice
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage]);

  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;

  // Summary Metrics
  const metrics = useMemo(() => {
    const totalVolume = transactions.reduce((acc, curr) => acc + (curr.status === 'Success' ? curr.amount : 0), 0);
    const successCount = transactions.filter(t => t.status === 'Success').length;
    const processingCount = transactions.filter(t => t.status === 'Processing').length;
    const failedCount = transactions.filter(t => t.status === 'Failed').length;
    const totalCommission = transactions.reduce((acc, curr) => acc + (curr.status === 'Success' ? curr.commission : 0), 0);
    const successRate = transactions.length > 0 ? Math.round((successCount / transactions.length) * 100) : 100;

    return {
      totalVolume,
      successCount,
      processingCount,
      failedCount,
      totalCommission,
      successRate
    };
  }, [transactions]);

  // Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedTxnIds(paginatedList.map(t => t.id));
    } else {
      setSelectedTxnIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedTxnIds(prev => 
      prev.includes(id) ? prev.filter(x => x!== id) : [...prev, id]
    );
  };

  const handleRetry = (id: string) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return {
         ...t,
          status: 'Success',
          gatewayResponse: 'TXN_RETRY_SUCCESS: Retried by Admin at ' + new Date().toLocaleTimeString()
        };
      }
      return t;
    }));
    showToast(`Transaction ${id} retried successfully!`);
  };

  const handleRefund = (id: string) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return {
         ...t,
          status: 'Refunded',
          gatewayResponse: 'ADMIN_REFUND_SETTLED: Source credit initiated'
        };
      }
      return t;
    }));
    showToast(`Refund for transaction ${id} initiated successfully!`);
  };

  const handleCreateNewTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName ||!newIdentifier ||!newAmount) {
      showToast('Please fill all required fields');
      return;
    }

    const amt = parseFloat(newAmount) || 199;
    const code = service.id.replace('-', '').toUpperCase().slice(0, 4);
    const newTxn: TransactionItem = {
      id: `TXN${Math.floor(1000000 + Math.random() * 9000000)}`,
      refId: `BBPS_${code}_${Math.floor(100000 + Math.random() * 900000)}`,
      customerName: newCustomerName,
      customerIdentifier: newIdentifier.startsWith(service.numberPrefix) ? newIdentifier : `${service.numberPrefix}${newIdentifier}`,
      operator: newOperator || service.operators[0],
      amount: amt,
      commission: Math.round(amt * (service.commissionRate / 100) * 100) / 100,
      status: 'Success',
      timestamp: 'Just now (Live)',
      paymentMode: newPaymentMode,
      gatewayResponse: 'MANUAL_DISPATCH_SUCCESS: Processed directly by Admin'
    };

    setTransactions(prev => [newTxn,...prev]);
    setIsNewTxnModalOpen(false);
    setNewCustomerName('');
    setNewIdentifier('');
    setNewAmount('');
    showToast(`New ${service.name} transaction processed successfully! ID: ${newTxn.id}`);
  };

  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Ref ID', 'Customer Name', 'Consumer/Identifier', 'Operator', 'Amount (INR)', 'Margin (INR)', 'Status', 'Date & Time', 'Payment Mode'];
    const rows = filteredTransactions.map(t => [
      t.id,
      t.refId,
      t.customerName,
      t.customerIdentifier,
      t.operator,
      t.amount,
      t.commission,
      t.status,
      t.timestamp,
      t.paymentMode
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','),...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${service.id}_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${filteredTransactions.length} records to CSV!`);
  };

  return (
    <>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
          <div className="toast show align-items-center text-white bg-dark border-0 shadow-lg rounded-3" role="alert">
            <div className="d-flex p-2 align-items-center">
              <i className="bi bi-check-circle-fill text-success fs-5 me-2"></i>
              <div className="toast-body flex-grow-1 fw-semibold small text-white">
                {toastMessage}
              </div>
              <button type="button" className="btn-close btn-close-white me-2" onClick={() => setToastMessage(null)}></button>
            </div>
          </div>
        </div>
      )}

      {/* Header with Title and Actions */}
      <div className="container-fluid py-3">
        <div className="row align-items-center page-title gx-3">
          <div className="col-12 col-md mb-3 mb-md-0">
            <div className="d-flex align-items-center">
              <div className="avatar avatar-50 rounded-circle bg-theme-1-subtle text-theme-1 me-3 d-flex align-items-center justify-content-center shadow-sm">
                <i className={`bi ${service.icon} fs-4`}></i>
              </div>
              <div>
                <div className="d-flex align-items-center gap-2">
                  <h4 className="mb-0 fw-bold">{service.name}</h4>
                  <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2">
                    {service.category}
                  </span>
                  {service.badge && (
                    <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2">
                      {service.badge}
                    </span>
                  )}
                </div>
                <p className="text-secondary small mb-0">{service.description}</p>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-auto d-flex align-items-center gap-2 flex-wrap">
            <button 
              className="btn btn-outline-theme btn-sm rounded-pill px-3 shadow-sm d-flex align-items-center gap-1"
              onClick={handleExportCSV}
            >
              <i className="bi bi-download"></i>
              <span>Export CSV</span>
            </button>
            <button 
              className="btn btn-theme btn-sm rounded-pill px-3 shadow-sm d-flex align-items-center gap-1"
              onClick={() => setIsNewTxnModalOpen(true)}
            >
              <i className="bi bi-plus-circle"></i>
              <span>Process New Transaction</span>
            </button>
          </div>
        </div>

        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="breadcrumb-theme mt-3 rounded">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item bi">
              <Link to="/app/finance-dashboard">
                <i className="bi bi-house-door me-1"></i> Dashboard
              </Link>
            </li>
            <li className="breadcrumb-item bi">
              <Link to="/app/services/overview">Services Hub</Link>
            </li>
            <li className="breadcrumb-item bi text-secondary">{service.category}</li>
            <li className="breadcrumb-item bi active fw-semibold" aria-current="page">{service.name}</li>
          </ol>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="container-fluid mt-2" id="main-content">
        {/* KPI Metrics Summary Blocks - Perfectly Equal Height */}
        <div className="row g-3 mb-3">
          {/* Card 1: Total Volume */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-theme-1-subtle text-theme-1 d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-currency-rupee fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Processed Volume</span>
                    <h5 className="mb-0 fw-bold">₹{metrics.totalVolume.toLocaleString('en-IN')}</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-success fw-semibold">
                    <i className="bi bi-arrow-up-right me-1"></i>+12.4% Today
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Success Rate */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-green">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-check2-circle fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Success Ratio</span>
                    <h5 className="mb-0 fw-bold text-success">{metrics.successRate}%</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-secondary">
                    {metrics.successCount} of {transactions.length} confirmed
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Pending Queue */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-yellow">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-warning-subtle text-warning d-flex align-items-center justify-content-center me-3 flex-shrink-0">
                    <i className="bi bi-hourglass-split fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Pending / Queue</span>
                    <h5 className="mb-0 fw-bold text-warning">{metrics.processingCount} Txns</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-danger fw-semibold">
                    {metrics.failedCount} Failed / Retry Needed
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Net Admin Margin */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="card adminuiux-card h-100 border-0 shadow-sm adminuiux-equal-card theme-purple">
              <div className="card-body p-3 p-lg-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="avatar avatar-50 rounded-circle bg-purple-subtle text-purple d-flex align-items-center justify-content-center me-3 flex-shrink-0" style={{ backgroundColor: 'rgba(111, 66, 193, 0.1)', color: '#6f42c1' }}>
                    <i className="bi bi-percent fs-4"></i>
                  </div>
                  <div>
                    <span className="text-secondary small fw-semibold d-block">Net Admin Margin</span>
                    <h5 className="mb-0 fw-bold">₹{metrics.totalCommission.toLocaleString('en-IN')}</h5>
                  </div>
                </div>
                <div className="mt-auto pt-2 border-top">
                  <small className="text-success fw-semibold">
                    Avg Rate: {service.commissionRate}%
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Operator Quick Filter Pills */}
        <div className="card adminuiux-card mb-3 border-0 shadow-sm">
          <div className="card-body py-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="small fw-bold text-secondary me-2">
                <i className="bi bi-funnel me-1"></i> Biller / Operator:
              </span>
              <button 
                className={`btn btn-sm rounded-pill px-3 ${operatorFilter === 'ALL' ? 'btn-theme' : 'btn-light'}`}
                onClick={() => setOperatorFilter('ALL')}
              >
                All Providers ({transactions.length})
              </button>
              {service.operators.map(op => {
                const count = transactions.filter(t => t.operator === op).length;
                return (
                  <button 
                    key={op}
                    className={`btn btn-sm rounded-pill px-3 ${operatorFilter === op ? 'btn-theme' : 'btn-light'}`}
                    onClick={() => setOperatorFilter(op)}
                  >
                    {op} <span className="badge bg-secondary-subtle text-secondary ms-1">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Transactions Card */}
        <div className="card adminuiux-card border-0 shadow-sm mb-4">
          {/* Card Header with Tabs */}
          <div className="card-header bg-transparent border-bottom pt-3 pb-0 px-3 px-lg-4">
            <div className="row align-items-center">
              <div className="col-12 col-md">
                <ul className="nav nav-tabs border-bottom-0">
                  <li className="nav-item">
                    <button 
                      className={`nav-link pb-3 fw-semibold ${activeTab === 'ALL' ? 'active text-theme-1 border-bottom border-primary border-3' : 'text-secondary'}`}
                      onClick={() => { setActiveTab('ALL'); setCurrentPage(1); }}
                    >
                      All Transactions ({transactions.length})
                    </button>
                  </li>
                  <li className="nav-item">
                    <button 
                      className={`nav-link pb-3 fw-semibold ${activeTab === 'Success' ? 'active text-success border-bottom border-success border-3' : 'text-secondary'}`}
                      onClick={() => { setActiveTab('Success'); setCurrentPage(1); }}
                    >
                      <i className="bi bi-check-circle-fill me-1 text-success"></i>
                      Confirmed ({metrics.successCount})
                    </button>
                  </li>
                  <li className="nav-item">
                    <button 
                      className={`nav-link pb-3 fw-semibold ${activeTab === 'Processing' ? 'active text-warning border-bottom border-warning border-3' : 'text-secondary'}`}
                      onClick={() => { setActiveTab('Processing'); setCurrentPage(1); }}
                    >
                      <i className="bi bi-clock-history me-1 text-warning"></i>
                      Processing ({metrics.processingCount})
                    </button>
                  </li>
                  <li className="nav-item">
                    <button 
                      className={`nav-link pb-3 fw-semibold ${activeTab === 'Failed' ? 'active text-danger border-bottom border-danger border-3' : 'text-secondary'}`}
                      onClick={() => { setActiveTab('Failed'); setCurrentPage(1); }}
                    >
                      <i className="bi bi-x-circle-fill me-1 text-danger"></i>
                      Failed / Issues ({metrics.failedCount})
                    </button>
                  </li>
                </ul>
              </div>

              {selectedTxnIds.length > 0 && (
                <div className="col-12 col-md-auto py-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge bg-primary rounded-pill px-2 py-1">
                      {selectedTxnIds.length} Selected
                    </span>
                    <button 
                      className="btn btn-sm btn-outline-danger rounded-pill"
                      onClick={() => {
                        selectedTxnIds.forEach(id => handleRefund(id));
                        setSelectedTxnIds([]);
                      }}
                    >
                      Bulk Refund
                    </button>
                    <button 
                      className="btn btn-sm btn-outline-theme rounded-pill"
                      onClick={() => {
                        selectedTxnIds.forEach(id => handleRetry(id));
                        setSelectedTxnIds([]);
                      }}
                    >
                      Bulk Retry
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="card-body border-bottom bg-light bg-opacity-25 p-3 px-lg-4">
            <div className="row g-2 align-items-center">
              {/* Search Box */}
              <div className="col-12 col-md-4 col-lg-4">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-secondary"></i>
                  </span>
                  <input 
                    type="text" 
                    className="form-control border-start-0 ps-0" 
                    placeholder="Search Txn ID, Customer, Account No..." 
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  />
                  {searchQuery && (
                    <button 
                      className="btn btn-outline-secondary border-start-0" 
                      type="button"
                      onClick={() => setSearchQuery('')}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
              </div>

              {/* Status Filter */}
              <div className="col-6 col-md-2 col-lg-2">
                <select 
                  className="form-select form-select-sm" 
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="ALL">Status: All</option>
                  <option value="Success">Success</option>
                  <option value="Processing">Processing</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              {/* Operator Filter */}
              <div className="col-6 col-md-3 col-lg-3">
                <select 
                  className="form-select form-select-sm" 
                  value={operatorFilter}
                  onChange={(e) => { setOperatorFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="ALL">Provider: All</option>
                  {service.operators.map(op => (
                    <option key={op} value={op}>{op}</option>
                  ))}
                </select>
              </div>

              {/* Payment Mode Filter */}
              <div className="col-6 col-md-2 col-lg-2">
                <select 
                  className="form-select form-select-sm" 
                  value={paymentModeFilter}
                  onChange={(e) => { setPaymentModeFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="ALL">Mode: All</option>
                  <option value="UPI">UPI</option>
                  <option value="NetBanking">Net Banking</option>
                  <option value="DebitCard">Debit Card</option>
                  <option value="CreditCard">Credit Card</option>
                  <option value="Wallet">Wallet</option>
                </select>
              </div>

              {/* Reset Filter Button */}
              <div className="col-6 col-md-1 col-lg-1 text-end">
                <button 
                  className="btn btn-outline-secondary btn-sm w-100" 
                  title="Reset all filters"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setOperatorFilter('ALL');
                    setPaymentModeFilter('ALL');
                    setActiveTab('ALL');
                    setCurrentPage(1);
                  }}
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 text-nowrap">
              <thead className="table-light">
                <tr className="small text-secondary text-uppercase">
                  <th style={{ width: '40px' }} className="ps-3">
                    <input 
                      type="checkbox" 
                      className="form-check-input"
                      checked={paginatedList.length > 0 && paginatedList.every(t => selectedTxnIds.includes(t.id))}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Transaction ID & Ref</th>
                  <th>Customer / Account</th>
                  <th>Biller & Circle</th>
                  <th>Amount (₹)</th>
                  <th>Margin</th>
                  <th>Status</th>
                  <th>Date & Time</th>
                  <th className="text-end pe-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-5 text-secondary">
                      <div className="my-3">
                        <i className="bi bi-inbox fs-1 text-secondary opacity-50"></i>
                        <p className="mt-2 fw-semibold">No transactions found matching the filter criteria.</p>
                        <button 
                          className="btn btn-sm btn-outline-theme rounded-pill mt-1"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('ALL');
                            setOperatorFilter('ALL');
                            setPaymentModeFilter('ALL');
                            setActiveTab('ALL');
                          }}
                        >
                          Clear Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((item) => {
                    const isSelected = selectedTxnIds.includes(item.id);
                    return (
                      <tr key={item.id} className={isSelected ? 'table-active' : ''}>
                        {/* Checkbox */}
                        <td className="ps-3">
                          <input 
                            type="checkbox" 
                            className="form-check-input"
                            checked={isSelected}
                            onChange={() => handleSelectRow(item.id)}
                          />
                        </td>

                        {/* Txn ID & Reference */}
                        <td>
                          <div className="d-flex align-items-center">
                            <div>
                              <div className="fw-bold text-dark font-monospace">{item.id}</div>
                              <small className="text-secondary font-monospace" style={{ fontSize: '0.75rem' }}>
                                {item.refId}
                              </small>
                            </div>
                            <button 
                              className="btn btn-link btn-sm text-secondary p-0 ms-2"
                              title="Copy Txn ID"
                              onClick={() => {
                                navigator.clipboard.writeText(item.id);
                                showToast(`Copied ${item.id} to clipboard!`);
                              }}
                            >
                              <i className="bi bi-copy"></i>
                            </button>
                          </div>
                        </td>

                        {/* Customer & Consumer Number */}
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="avatar avatar-35 rounded-circle bg-theme-1-subtle text-theme-1 fw-bold me-2 d-flex align-items-center justify-content-center">
                              {item.customerName.charAt(0)}
                            </div>
                            <div>
                              <div className="fw-semibold text-dark">{item.customerName}</div>
                              <small className="text-secondary font-monospace">
                                {item.customerIdentifier}
                              </small>
                            </div>
                          </div>
                        </td>

                        {/* Operator & Circle */}
                        <td>
                          <div>
                            <span className="badge bg-light text-dark border px-2 py-1 fw-semibold">
                              {item.operator}
                            </span>
                            {item.circle && (
                              <div className="small text-secondary mt-1" style={{ fontSize: '0.75rem' }}>
                                <i className="bi bi-geo-alt me-1"></i>{item.circle}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Amount & Mode */}
                        <td>
                          <div>
                            <span className="fw-bold fs-6">₹{item.amount.toLocaleString('en-IN')}</span>
                            <div>
                              <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.7rem' }}>
                                {item.paymentMode}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Margin */}
                        <td>
                          <span className="text-success fw-semibold">
                            +₹{item.commission.toFixed(2)}
                          </span>
                        </td>

                        {/* Status */}
                        <td>
                          {item.status === 'Success' && (
                            <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-1">
                              <i className="bi bi-check-circle-fill me-1"></i> Success
                            </span>
                          )}
                          {item.status === 'Processing' && (
                            <span className="badge bg-warning-subtle text-warning border border-warning-subtle rounded-pill px-2 py-1">
                              <i className="bi bi-hourglass-split me-1"></i> Processing
                            </span>
                          )}
                          {item.status === 'Failed' && (
                            <span className="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill px-2 py-1">
                              <i className="bi bi-x-circle-fill me-1"></i> Failed
                            </span>
                          )}
                          {item.status === 'Refunded' && (
                            <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill px-2 py-1">
                              <i className="bi bi-arrow-return-left me-1"></i> Refunded
                            </span>
                          )}
                        </td>

                        {/* Timestamp */}
                        <td className="small text-secondary">
                          {item.timestamp}
                        </td>

                        {/* Action Buttons */}
                        <td className="text-end pe-3">
                          <div className="btn-group btn-group-sm">
                            <button 
                              className="btn btn-light" 
                              title="Audit Details"
                              onClick={() => setViewingTxn(item)}
                            >
                              <i className="bi bi-eye text-primary"></i>
                            </button>

                            {item.status === 'Processing' && (
                              <button 
                                className="btn btn-light" 
                                title="Force Retry"
                                onClick={() => handleRetry(item.id)}
                              >
                                <i className="bi bi-arrow-repeat text-warning"></i>
                              </button>
                            )}

                            {item.status === 'Failed' && (
                              <button 
                                className="btn btn-light" 
                                title="Retry Transaction"
                                onClick={() => handleRetry(item.id)}
                              >
                                <i className="bi bi-arrow-clockwise text-theme-1"></i>
                              </button>
                            )}

                            {item.status!== 'Refunded' && (
                              <button 
                                className="btn btn-light" 
                                title="Initiate Refund"
                                onClick={() => handleRefund(item.id)}
                              >
                                <i className="bi bi-cash-stack text-danger"></i>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="card-footer bg-white border-top py-3 px-3 px-lg-4">
            <div className="row align-items-center">
              <div className="col-12 col-md mb-2 mb-md-0 small text-secondary">
                Showing <strong className="text-dark">{filteredTransactions.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to <strong className="text-dark">{Math.min(currentPage * pageSize, filteredTransactions.length)}</strong> of <strong className="text-dark">{filteredTransactions.length}</strong> transactions
              </div>

              <div className="col-12 col-md-auto">
                <nav aria-label="Page navigation">
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>
                        <i className="bi bi-chevron-left"></i>
                      </button>
                    </li>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <li key={p} className={`page-item ${currentPage === p ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => setCurrentPage(p)}>
                          {p}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>
                        <i className="bi bi-chevron-right"></i>
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Nav to other Services in the strip */}
        <div className="card adminuiux-card border-0 shadow-sm mb-4">
          <div className="card-header bg-transparent border-bottom py-3">
            <h6 className="mb-0 fw-bold">
              <i className="bi bi-grid-3x3-gap me-2 text-theme-1"></i> Quick Utility Services Switcher
            </h6>
          </div>
          <div className="card-body p-3 p-lg-4">
            <div className="row g-2 row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5">
              {getAllUtilityServices()
               .filter(s => s.id!== service.id)
               .map(rel => (
                  <div key={rel.id} className="col">
                    <Link 
                      to={`/app/services/${rel.id}`}
                      className="card h-100 adminuiux-equal-card text-decoration-none border shadow-none bg-light bg-opacity-50 p-3 text-center transition-all hover-shadow"
                      style={{ minHeight: '135px' }}
                    >
                      <div className="avatar avatar-40 rounded-circle bg-white shadow-sm mx-auto mb-2 d-flex align-items-center justify-content-center text-primary flex-shrink-0">
                        <i className={`bi ${rel.icon} fs-5`}></i>
                      </div>
                      <div className="fw-semibold text-dark small text-truncate w-100 mb-1">{rel.name}</div>
                      <span className="badge bg-white text-secondary border rounded-pill px-2 py-1 mx-auto small text-truncate mt-auto" style={{ fontSize: '0.65rem', maxWidth: '100%' }}>
                        {rel.category}
                      </span>
                    </Link>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODAL 1: VIEW AUDIT DETAILS ================= */}
      {viewingTxn && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg border-0 rounded-4">
              <div className="modal-header border-bottom py-3 px-4">
                <div className="d-flex align-items-center">
                  <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-2 d-flex align-items-center justify-content-center">
                    <i className="bi bi-receipt fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold mb-0">Transaction Audit</h5>
                    <small className="text-secondary font-monospace">{viewingTxn.id}</small>
                  </div>
                </div>
                <button type="button" className="btn-close" onClick={() => setViewingTxn(null)}></button>
              </div>

              <div className="modal-body p-4">
                {/* Amount Banner */}
                <div className="bg-light rounded-3 p-3 text-center mb-3">
                  <span className="text-secondary small fw-semibold text-uppercase">Processed Amount</span>
                  <h2 className="fw-bold mb-1 text-dark">₹{viewingTxn.amount.toLocaleString('en-IN')}</h2>
                  <div>
                    {viewingTxn.status === 'Success' && (
                      <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1">
                        <i className="bi bi-check-circle-fill me-1"></i> Payment Settled
                      </span>
                    )}
                    {viewingTxn.status === 'Processing' && (
                      <span className="badge bg-warning-subtle text-warning rounded-pill px-3 py-1">
                        <i className="bi bi-hourglass-split me-1"></i> Awaiting Operator Confirmation
                      </span>
                    )}
                    {viewingTxn.status === 'Failed' && (
                      <span className="badge bg-danger-subtle text-danger rounded-pill px-3 py-1">
                        <i className="bi bi-x-circle-fill me-1"></i> Transaction Failed
                      </span>
                    )}
                    {viewingTxn.status === 'Refunded' && (
                      <span className="badge bg-info-subtle text-info rounded-pill px-3 py-1">
                        <i className="bi bi-arrow-return-left me-1"></i> Refund Settled
                      </span>
                    )}
                  </div>
                </div>

                {/* Details List */}
                <div className="list-group list-group-flush small">
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Service</span>
                    <strong className="text-dark">{service.name}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Customer</span>
                    <strong className="text-dark">{viewingTxn.customerName}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">{service.placeholderLabel}</span>
                    <strong className="text-dark font-monospace">{viewingTxn.customerIdentifier}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Operator / Authority</span>
                    <strong className="text-dark">{viewingTxn.operator}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Payment Mode</span>
                    <strong className="text-dark">{viewingTxn.paymentMode}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Admin Margin Earned</span>
                    <strong className="text-success">+₹{viewingTxn.commission.toFixed(2)}</strong>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Gateway Ref No</span>
                    <span className="text-dark font-monospace">{viewingTxn.refId}</span>
                  </div>
                  <div className="list-group-item d-flex justify-content-between px-0 py-2">
                    <span className="text-secondary">Timestamp</span>
                    <span className="text-dark">{viewingTxn.timestamp}</span>
                  </div>
                  <div className="list-group-item px-0 py-2">
                    <span className="text-secondary d-block mb-1">Central Switch Response:</span>
                    <div className="p-2 bg-dark text-white rounded font-monospace small" style={{ fontSize: '0.75rem' }}>
                      {viewingTxn.gatewayResponse}
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer border-top py-3 px-4">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setViewingTxn(null)}>
                  Close
                </button>
                {viewingTxn.status === 'Processing' || viewingTxn.status === 'Failed' ? (
                  <button 
                    type="button" 
                    className="btn btn-theme rounded-pill px-4"
                    onClick={() => {
                      handleRetry(viewingTxn.id);
                      setViewingTxn(null);
                    }}
                  >
                    Retry Now
                  </button>
                ) : viewingTxn.status!== 'Refunded' ? (
                  <button 
                    type="button" 
                    className="btn btn-outline-danger rounded-pill px-4"
                    onClick={() => {
                      handleRefund(viewingTxn.id);
                      setViewingTxn(null);
                    }}
                  >
                    Initiate Refund
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: PROCESS TRANSACTION ================= */}
      {isNewTxnModalOpen && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg border-0 rounded-4">
              <form onSubmit={handleCreateNewTransaction}>
                <div className="modal-header border-bottom py-3 px-4">
                  <div className="d-flex align-items-center">
                    <div className="avatar avatar-40 rounded-circle bg-theme-1-subtle text-theme-1 me-2 d-flex align-items-center justify-content-center">
                      <i className={`bi ${service.icon} fs-5`}></i>
                    </div>
                    <div>
                      <h5 className="modal-title fw-bold mb-0">Dispatch {service.name}</h5>
                      <small className="text-secondary">Direct Admin Terminal Execution</small>
                    </div>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setIsNewTxnModalOpen(false)}></button>
                </div>

                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Customer Full Name *</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="e.g. Ramesh Chandra" 
                      required
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">{service.placeholderLabel} *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">{service.numberPrefix}</span>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder={service.numberPrefix === '+91 ' ? '9876543210' : 'Enter Consumer / ID'} 
                        required
                        value={newIdentifier}
                        onChange={(e) => setNewIdentifier(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Operator / Biller *</label>
                      <select 
                        className="form-select" 
                        value={newOperator}
                        onChange={(e) => setNewOperator(e.target.value)}
                      >
                        {service.operators.map(op => (
                          <option key={op} value={op}>{op}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Amount (INR ₹) *</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="e.g. 299" 
                        required
                        min="1"
                        value={newAmount}
                        onChange={(e) => setNewAmount(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Payment Mode</label>
                    <div className="d-flex gap-3 flex-wrap">
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="payMode" 
                          id="modeUPI" 
                          checked={newPaymentMode === 'UPI'}
                          onChange={() => setNewPaymentMode('UPI')}
                        />
                        <label className="form-check-label small" htmlFor="modeUPI">
                          UPI
                        </label>
                      </div>
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="payMode" 
                          id="modeNB" 
                          checked={newPaymentMode === 'NetBanking'}
                          onChange={() => setNewPaymentMode('NetBanking')}
                        />
                        <label className="form-check-label small" htmlFor="modeNB">
                          Net Banking
                        </label>
                      </div>
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="payMode" 
                          id="modeCard" 
                          checked={newPaymentMode === 'DebitCard'}
                          onChange={() => setNewPaymentMode('DebitCard')}
                        />
                        <label className="form-check-label small" htmlFor="modeCard">
                          Debit Card
                        </label>
                      </div>
                      <div className="form-check">
                        <input 
                          className="form-check-input" 
                          type="radio" 
                          name="payMode" 
                          id="modeWlt" 
                          checked={newPaymentMode === 'Wallet'}
                          onChange={() => setNewPaymentMode('Wallet')}
                        />
                        <label className="form-check-label small" htmlFor="modeWlt">
                          Wallet
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top py-3 px-4">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsNewTxnModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-theme rounded-pill px-4">
                    <i className="bi bi-lightning-charge me-1"></i> Execute Transaction
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ServiceManager;
