import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface EmployeeOption {
  _id?: string;
  id?: string;
  employeeCode: string;
  name: string;
  designation?: string;
  department?: string;
  avatar?: string;
}

interface EmployeeSearchSelectProps {
  employees: EmployeeOption[];
  value: string;
  onChange: (employee: EmployeeOption | null) => void;
  placeholder?: string;
  invalid?: boolean;
}

const EmployeeSearchSelect: React.FC<EmployeeSearchSelectProps> = ({
  employees,
  value,
  onChange,
  placeholder = 'Search by employee name or EMP ID...',
  invalid = false,
}) => {
  const selectedEmp = useMemo(
    () => employees.find((e) => e.employeeCode === value) || null,
    [employees, value]
  );

  const [query, setQuery] = useState(
    selectedEmp ? `${selectedEmp.name} (${selectedEmp.employeeCode})` : ''
  );
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedEmp) {
      setQuery(`${selectedEmp.name} (${selectedEmp.employeeCode})`);
    } else if (!value) {
      setQuery('');
    }
  }, [selectedEmp, value]);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const selectedLabel = selectedEmp
      ? `${selectedEmp.name} (${selectedEmp.employeeCode})`.toLowerCase()
      : '';
    const effectiveQ = q === selectedLabel ? '' : q;
    const filtered = effectiveQ
      ? employees.filter(
          (e) =>
            String(e.name || '').toLowerCase().includes(effectiveQ) ||
            String(e.employeeCode || '').toLowerCase().includes(effectiveQ) ||
            String(e.designation || '').toLowerCase().includes(effectiveQ) ||
            String(e.department || '').toLowerCase().includes(effectiveQ)
        )
      : employees;
    return filtered.slice(0, 20);
  }, [employees, query, selectedEmp]);

  return (
    <div ref={wrapRef} className="position-relative">
      <div className="input-group">
        <span className="input-group-text bg-transparent text-secondary">
          <i className="bi bi-search"></i>
        </span>
        <input
          type="text"
          className={`form-control ${invalid ? 'is-invalid' : ''}`}
          placeholder={placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            setOpen(true);
            if (!nextVal.trim()) {
              onChange(null);
            }
          }}
          autoComplete="off"
        />
        {(query || value) && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            title="Clear selection"
            onClick={() => {
              setQuery('');
              onChange(null);
              setOpen(true);
            }}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        )}
      </div>

      {open && (
        <div
          className="dropdown-menu show w-100 shadow-lg border rounded-3 mt-1 p-1"
          style={{ maxHeight: '220px', overflowY: 'auto', zIndex: 1080 }}
        >
          {suggestions.length === 0 ? (
            <div className="px-3 py-2 text-secondary small">
              No matching employee found for "{query}"
            </div>
          ) : (
            suggestions.map((emp) => {
              const isSelected = emp.employeeCode === value;
              return (
                <button
                  key={emp.employeeCode}
                  type="button"
                  className={`dropdown-item rounded-2 d-flex align-items-center justify-content-between gap-2 py-2 ${
                    isSelected ? 'active' : ''
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(emp);
                    setQuery(`${emp.name} (${emp.employeeCode})`);
                    setOpen(false);
                  }}
                >
                  <div className="text-truncate">
                    <div className="fw-semibold small text-truncate">{emp.name}</div>
                    {emp.designation && (
                      <div
                        className={`small text-truncate ${isSelected ? 'text-white-50' : 'text-secondary'}`}
                        style={{ fontSize: '11px' }}
                      >
                        {emp.designation}
                        {emp.department ? ` • ${emp.department}` : ''}
                      </div>
                    )}
                  </div>
                  <span
                    className={`badge rounded-pill font-monospace flex-shrink-0 ${
                      isSelected ? 'bg-white text-primary' : 'bg-primary-subtle text-primary'
                    }`}
                  >
                    {emp.employeeCode}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default EmployeeSearchSelect;
