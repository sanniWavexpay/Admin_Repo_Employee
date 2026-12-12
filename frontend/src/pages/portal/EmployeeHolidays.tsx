import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import {
  useGetHolidaysQuery,
  useCreateHolidayMutation,
  useUpdateHolidayMutation,
  useConfirmHolidayMutation,
  useDeleteHolidayMutation,
} from '../../store/api/apiSlice';
import { useToast } from '../../contexts/ToastContext';
import { SectionLoader, ButtonSpinner } from '../../components/ThemeLoader';

interface HolidayItem {
  id: string;
  name: string;
  date: string;
  isoDate: string;
  day: string;
  month: string;
  monthShort: string;
  type: string;
  branches: string;
  branchId: string;
  approvalStatus: 'Confirmed' | 'Pending_Review' | 'Cancelled';
}

const EmployeeHolidays: React.FC = () => {
  const { showToast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isBranchAdmin = currentUser?.role === 'branch_admin';
  const isAdmin = isSuperAdmin || isBranchAdmin;

  const queryBranchId = isSuperAdmin
    ? activeBranchId
    : currentUser?.branchId || activeBranchId || 'all';

  const activeBranch =
    branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  const { data: holidaysApiData, isLoading: isLoadingHolidays, refetch } = useGetHolidaysQuery({
    branchId: queryBranchId,
    ...(isAdmin ? {} : { onlyConfirmed: 'true' }),
  });
  const [createHolidayApi, { isLoading: isCreating }] = useCreateHolidayMutation();
  const [updateHolidayApi, { isLoading: isUpdating }] = useUpdateHolidayMutation();
  const [confirmHolidayApi] = useConfirmHolidayMutation();
  const [deleteHolidayApi] = useDeleteHolidayMutation();

  const [filterType, setFilterType] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    isoDate: '',
    type: isBranchAdmin ? 'Regional State' : 'Gazetted National',
    branchId: isBranchAdmin ? currentUser?.branchId || 'all' : 'all',
    approvalStatus: 'Confirmed' as 'Confirmed' | 'Pending_Review',
  });

  const holidaysList: HolidayItem[] = useMemo(() => {
    if (holidaysApiData && Array.isArray(holidaysApiData.data)) {
      return holidaysApiData.data.map((h: any) => {
        let dateNum = String(h.date || '15').trim();
        if (dateNum.includes(' ')) dateNum = dateNum.split(' ')[0];

        let mShort = (h.monthShort || '').trim();
        if (!mShort && h.month) {
          mShort = h.month.trim().split(' ')[0].substring(0, 3).toUpperCase();
        }
        if (!mShort) mShort = 'HOL';

        return {
          id: h._id || h.holidayId || h.id,
          name: h.name,
          date: dateNum,
          isoDate: h.isoDate || '',
          day: h.day || 'Weekday',
          month: h.month || '2026',
          monthShort: mShort,
          type: h.type || 'Gazetted National',
          branches: h.branches || 'All National Branches',
          branchId: h.branchId || 'all',
          approvalStatus: h.approvalStatus || 'Confirmed',
        };
      });
    }
    return [];
  }, [holidaysApiData]);

  const filteredHolidays = holidaysList.filter((h) => {
    if (filterType === 'ALL') return true;
    return h.type === filterType;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      isoDate: '',
      type: isBranchAdmin ? 'Regional State' : 'Gazetted National',
      branchId: isBranchAdmin ? currentUser?.branchId || 'all' : 'all',
      approvalStatus: 'Confirmed',
    });
    setModalOpen(true);
  };

  const resolveHolidayIsoDate = (h: any): string => {
    if (h?.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(h.isoDate).trim())) {
      return String(h.isoDate).trim();
    }
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const mIdx = months.indexOf(String(h?.monthShort || '').toUpperCase());
    const dayNum = Number(h?.date);
    const yearNum = Number(h?.year || new Date().getFullYear());
    if (mIdx >= 0 && Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 31) {
      return `${yearNum}-${String(mIdx + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    }
    return '';
  };

  const openEditModal = (h: HolidayItem) => {
    setEditingId(h.id);
    setForm({
      name: h.name,
      isoDate: resolveHolidayIsoDate(h),
      type: h.type,
      branchId: h.branchId || 'all',
      approvalStatus: h.approvalStatus === 'Pending_Review' ? 'Pending_Review' : 'Confirmed',
    });
    setModalOpen(true);
  };

  const handleSaveHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.isoDate) {
      showToast('Holiday name and date are required.', 'error');
      return;
    }
    try {
      const targetBranch = isBranchAdmin ? currentUser?.branchId || 'all' : form.branchId;
      if (editingId) {
        await updateHolidayApi({
          id: editingId,
          name: form.name.trim(),
          isoDate: form.isoDate,
          type: form.type,
          branchId: targetBranch,
        }).unwrap();
        showToast('Holiday updated successfully!', 'success', 'Holiday Updated');
      } else {
        await createHolidayApi({
          name: form.name.trim(),
          isoDate: form.isoDate,
          type: form.type,
          branchId: targetBranch,
          approvalStatus: form.approvalStatus,
        }).unwrap();
        showToast('Holiday added to calendar!', 'success', 'Holiday Added');
      }
      await refetch();
      setModalOpen(false);
    } catch (err: any) {
      showToast(err?.data?.message || 'Unable to save holiday.', 'error');
    }
  };

  const handleConfirmHoliday = async (holiday: HolidayItem, decision: 'Confirmed' | 'Cancelled') => {
    try {
      await confirmHolidayApi({ id: holiday.id, decision }).unwrap();
      await refetch();
      showToast(
        decision === 'Confirmed'
          ? `"${holiday.name}" confirmed & activated!`
          : `"${holiday.name}" cancelled (Working Day).`,
        decision === 'Confirmed' ? 'success' : 'info'
      );
    } catch (err: any) {
      showToast(err?.data?.message || 'Failed to update confirmation.', 'error');
    }
  };

  const handleDeleteHoliday = async (holiday: HolidayItem) => {
    try {
      await deleteHolidayApi(holiday.id).unwrap();
      await refetch();
      showToast(`"${holiday.name}" removed from calendar.`, 'info', 'Holiday Removed');
    } catch (err: any) {
      showToast(err?.data?.message || 'Permission denied or delete failed.', 'error');
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'Gazetted National':
        return <span className="badge rounded-pill bg-success-subtle text-success fw-bold px-2.5 py-1">Gazetted National</span>;
      case 'Regional State':
        return <span className="badge rounded-pill bg-primary-subtle text-primary fw-bold px-2.5 py-1">Regional Holiday</span>;
      case 'Company Shutdown':
        return <span className="badge rounded-pill bg-danger-subtle text-danger fw-bold px-2.5 py-1">Company Shutdown</span>;
      default:
        return <span className="badge rounded-pill bg-warning-subtle text-warning fw-bold px-2.5 py-1">{type}</span>;
    }
  };

  return (
    <div className="container-fluid py-3 px-3 px-md-4 employee-portal-page">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 p-2.5 d-flex align-items-center justify-content-center text-white shadow-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #0D9488, #0F766E)', width: 44, height: 44 }}
          >
            <i className="bi bi-calendar3 fs-4"></i>
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-body">Annual Holiday Calendar</h4>
            <p className="text-secondary small mb-0">
              National gazetted &amp; regional holidays for {activeBranch?.name || 'All Branches'}
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0 flex-wrap">
          <select
            className="form-select form-select-sm rounded-3 shadow-none fw-semibold"
            style={{ width: '180px' }}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="ALL">All Holidays ({holidaysList.length})</option>
            <option value="Gazetted National">Gazetted National</option>
            <option value="Regional State">Regional State</option>
            <option value="Company Shutdown">Company Shutdown</option>
          </select>

          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="btn btn-sm btn-primary rounded-3 px-3 py-1.5 fw-bold d-flex align-items-center gap-1.5 shadow-sm"
            >
              <i className="bi bi-plus-lg"></i>
              <span>{isBranchAdmin ? 'Add Regional Holiday' : 'Add Holiday'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Holidays Grid */}
      <div className="row g-3 align-items-stretch">
        {isLoadingHolidays ? (
          <div className="col-12">
            <SectionLoader message="Loading holiday calendar..." minHeight="220px" />
          </div>
        ) : filteredHolidays.length === 0 ? (
          <div className="col-12">
            <div className="card adminuiux-card glass-card p-4 rounded-4 text-center text-secondary">
              No holidays found for this filter.
            </div>
          </div>
        ) : (
          filteredHolidays.map((holiday) => {
            const canManage =
              isSuperAdmin || (isBranchAdmin && holiday.branchId === currentUser?.branchId);
            const isPendingReview = holiday.approvalStatus === 'Pending_Review';
            return (
              <div key={holiday.id} className="col-12 col-md-6 col-xl-4 d-flex flex-column">
                <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-column justify-content-between gap-2" style={{ minHeight: '108px' }}>
                  <div className="d-flex flex-row align-items-center gap-3">
                    <div
                      className="rounded-3 p-2 text-center text-white flex-shrink-0"
                      style={{
                        background: holiday.type === 'Gazetted National'
                          ? 'linear-gradient(135deg, #10B981, #059669)'
                          : holiday.type === 'Regional State'
                          ? 'linear-gradient(135deg, #3B82F6, #2563EB)'
                          : 'linear-gradient(135deg, #8B5CF6, #7C3AED)',
                        width: '58px',
                        height: '58px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                      }}
                    >
                      <span className="d-block fw-bold fs-5 text-white lh-1">{holiday.date}</span>
                      <span className="text-white-50 small fw-semibold" style={{ fontSize: '10px' }}>{holiday.monthShort}</span>
                    </div>

                    <div className="flex-grow-1 overflow-hidden">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                        <h6 className="fw-bold text-body mb-0 text-truncate">{holiday.name}</h6>
                        {canManage && (
                          <div className="d-flex align-items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditModal(holiday)}
                              className="btn btn-sm btn-outline-primary p-1 rounded-2"
                              title="Edit Holiday"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHoliday(holiday)}
                              className="btn btn-sm btn-outline-danger p-1 rounded-2"
                              title="Delete Holiday"
                            >
                              <i className="bi bi-trash3"></i>
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="d-flex align-items-center gap-1.5 flex-wrap mb-1">
                        {getTypeBadge(holiday.type)}
                        {isPendingReview && (
                          <span className="badge rounded-pill bg-warning-subtle text-warning fw-bold px-2 py-0.5" style={{ fontSize: '10px' }}>
                            Needs Approval
                          </span>
                        )}
                      </div>
                      <small className="text-secondary d-block text-truncate">
                        <i className="bi bi-geo-alt me-1 text-primary"></i>{holiday.branches}
                      </small>
                    </div>
                  </div>

                  {canManage && isPendingReview && (
                    <div className="d-flex align-items-center gap-2 pt-2 border-top">
                      <button
                        type="button"
                        onClick={() => handleConfirmHoliday(holiday, 'Confirmed')}
                        className="btn btn-sm btn-success flex-grow-1 rounded-pill py-1 fw-bold"
                        style={{ fontSize: '11.5px' }}
                      >
                        <i className="bi bi-check-lg me-1"></i>Agree &amp; Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmHoliday(holiday, 'Cancelled')}
                        className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1 fw-bold"
                        style={{ fontSize: '11.5px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Holiday Modal */}
      {modalOpen && isAdmin && (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold mb-0">
                  {editingId
                    ? 'Edit Holiday'
                    : isBranchAdmin
                      ? `Add Regional Holiday (${activeBranch?.name})`
                      : 'Add National / Regional Holiday'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setModalOpen(false)}></button>
              </div>
              <form onSubmit={handleSaveHoliday}>
                <div className="modal-body d-flex flex-column gap-3">
                  <div>
                    <label className="form-label fw-semibold small">Holiday Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Chhath Puja / Maharashtra Day"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label fw-semibold small">Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={form.isoDate}
                      onChange={(e) => setForm({ ...form, isoDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label fw-semibold small">Holiday Scope / Type</label>
                    <select
                      className="form-select"
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                    >
                      {isSuperAdmin && <option value="Gazetted National">Gazetted National (All India)</option>}
                      <option value="Regional State">Regional State Holiday</option>
                      <option value="Company Shutdown">Company Shutdown</option>
                    </select>
                  </div>
                  {!editingId && (
                    <div>
                      <label className="form-label fw-semibold small">Confirmation Mode</label>
                      <select
                        className="form-select"
                        value={form.approvalStatus}
                        onChange={(e) =>
                          setForm({ ...form, approvalStatus: e.target.value as 'Confirmed' | 'Pending_Review' })
                        }
                      >
                        <option value="Confirmed">Confirm Immediately (Active Now)</option>
                        <option value="Pending_Review">Ask 7 Days Before on Dashboard</option>
                      </select>
                    </div>
                  )}
                  {isSuperAdmin ? (
                    <div>
                      <label className="form-label fw-semibold small">Applicable Region / Branch</label>
                      <select
                        className="form-select"
                        value={form.branchId}
                        onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                      >
                        <option value="all">All National Branches (Pan-India)</option>
                        {branches
                          .filter((b) => b.id !== 'all')
                          .map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  ) : (
                    <div className="alert alert-info py-2 px-3 small mb-0">
                      <i className="bi bi-geo-alt-fill me-1"></i>
                      Scoped exclusively to <strong>{activeBranch?.name}</strong> employees.
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top">
                  <button type="button" className="btn btn-light" onClick={() => setModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary fw-bold" disabled={isCreating || isUpdating}>
                    {isCreating || isUpdating ? <ButtonSpinner label="Saving..." /> : editingId ? 'Update Holiday' : 'Save Holiday'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeHolidays;
