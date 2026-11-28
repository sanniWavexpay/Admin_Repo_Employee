import React, { useState, useMemo } from 'react';
import { useAppSelector } from '../../store';
import { useGetHolidaysQuery } from '../../store/api/apiSlice';
import { SectionLoader } from '../../components/ThemeLoader';

interface HolidayItem {
  id: string;
  name: string;
  date: string;
  day: string;
  month: string;
  monthShort: string;
  type: string;
  branches: string;
}

const DEFAULT_HOLIDAYS: HolidayItem[] = [
  { id: 'hol_01', name: 'Republic Day', date: '26', day: 'Monday', month: 'January 2026', monthShort: 'JAN', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_02', name: 'Maha Shivratri', date: '18', day: 'Wednesday', month: 'February 2026', monthShort: 'FEB', type: 'Regional State', branches: 'Mumbai, Pune' },
  { id: 'hol_03', name: 'Holi Festival of Colors', date: '04', day: 'Wednesday', month: 'March 2026', monthShort: 'MAR', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_04', name: 'Ugadi / Gudi Padwa', date: '20', day: 'Friday', month: 'March 2026', monthShort: 'MAR', type: 'Regional State', branches: 'Bengaluru, Mumbai, Pune' },
  { id: 'hol_05', name: 'Good Friday', date: '03', day: 'Friday', month: 'April 2026', monthShort: 'APR', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_06', name: 'Eid-ul-Fitr', date: '21', day: 'Tuesday', month: 'April 2026', monthShort: 'APR', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_07', name: 'Independence Day', date: '15', day: 'Saturday', month: 'August 2026', monthShort: 'AUG', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_08', name: 'Ganesh Chaturthi', date: '15', day: 'Tuesday', month: 'September 2026', monthShort: 'SEP', type: 'Regional State', branches: 'Mumbai, Pune' },
  { id: 'hol_09', name: 'Mahatma Gandhi Jayanti', date: '02', day: 'Friday', month: 'October 2026', monthShort: 'OCT', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_10', name: 'Dussehra (Vijayadashami)', date: '20', day: 'Tuesday', month: 'October 2026', monthShort: 'OCT', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_11', name: 'Karnataka Rajyotsava', date: '01', day: 'Sunday', month: 'November 2026', monthShort: 'NOV', type: 'Regional State', branches: 'Bengaluru Tech Hub' },
  { id: 'hol_12', name: 'Diwali Festival (Deepavali)', date: '12', day: 'Thursday', month: 'November 2026', monthShort: 'NOV', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_13', name: 'Guru Nanak Jayanti', date: '24', day: 'Tuesday', month: 'November 2026', monthShort: 'NOV', type: 'Gazetted National', branches: 'All National Branches' },
  { id: 'hol_14', name: 'Christmas Celebration', date: '25', day: 'Friday', month: 'December 2026', monthShort: 'DEC', type: 'Company Shutdown', branches: 'All National Branches' },
];

const EmployeeHolidays: React.FC = () => {
  const currentUser = useAppSelector((state) => state.auth.user);
  const activeBranchId = useAppSelector((state) => state.branch.selectedBranchId);
  const branches = useAppSelector((state) => state.branch.branches);
  const activeBranch = branches.find((b) => b.id === (currentUser?.branchId || activeBranchId)) || branches[0];

  const { data: holidaysApiData, isLoading: isLoadingHolidays } = useGetHolidaysQuery();
  const [filterType, setFilterType] = useState('ALL');

  const holidaysList: HolidayItem[] = useMemo(() => {
    if (holidaysApiData && holidaysApiData.data && holidaysApiData.data.length > 0) {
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
          day: h.day || 'Weekday',
          month: h.month || '2026',
          monthShort: mShort,
          type: h.type || 'Gazetted National',
          branches: h.branches || (h.applicableBranches ? h.applicableBranches.join(', ') : 'All Branches'),
        };
      });
    }
    return DEFAULT_HOLIDAYS;
  }, [holidaysApiData]);

  const filteredHolidays = holidaysList.filter((h) => {
    if (filterType === 'ALL') return true;
    return h.type === filterType;
  });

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
            <h4 className="fw-bold mb-0 text-body">Annual Holiday Calendar 2026</h4>
            <p className="text-secondary small mb-0">
              Official national gazetted &amp; state regional holidays applicable for {activeBranch.name}
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto ms-md-0">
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
        </div>
      </div>

      {/* Holidays Grid */}
      <div className="row g-3 align-items-stretch">
        {isLoadingHolidays ? (
          <div className="col-12">
            <SectionLoader message="Loading holiday calendar..." minHeight="220px" />
          </div>
        ) : (
          filteredHolidays.map((holiday) => (
          <div key={holiday.id} className="col-12 col-md-6 col-xl-4 d-flex flex-column">
            <div className="card adminuiux-card glass-card p-3 rounded-4 border-0 shadow-sm h-100 d-flex flex-row align-items-center gap-3" style={{ minHeight: '104px' }}>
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
                </div>
                <div className="mb-1">{getTypeBadge(holiday.type)}</div>
                <small className="text-secondary d-block text-truncate">
                  <i className="bi bi-geo-alt me-1 text-primary"></i>{holiday.branches}
                </small>
              </div>
            </div>
          </div>
        ))
        )}
      </div>
    </div>
  );
};

export default EmployeeHolidays;
