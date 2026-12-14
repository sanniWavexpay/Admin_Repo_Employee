import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLazySearchEmployeeDirectoryQuery } from "../store/api/apiSlice";

export interface EmployeeOption {
  _id?: string;
  id?: string;
  employeeCode: string;
  name: string;
  designation?: string;
  department?: string;
  branchId?: string;
  branchName?: string;
  avatar?: string;
}

interface EmployeeSearchSelectProps {
  employees?: EmployeeOption[];
  value: string;
  onChange: (employee: EmployeeOption | null) => void;
  placeholder?: string;
  invalid?: boolean;
  useDirectory?: boolean;
  branchId?: string;
  excludeSelf?: boolean;
  excludeCodes?: string[];
}

const EmployeeSearchSelect: React.FC<EmployeeSearchSelectProps> = ({
  employees = [],
  value,
  onChange,
  placeholder = "Type employee name or EMP ID...",
  invalid = false,
  useDirectory = false,
  branchId,
  excludeSelf = false,
  excludeCodes = [],
}) => {
  const [selectedCache, setSelectedCache] = useState<EmployeeOption | null>(null);
  const selectedEmp = useMemo(
    () => employees.find((e) => e.employeeCode === value) || (selectedCache?.employeeCode === value ? selectedCache : null),
    [employees, value, selectedCache]
  );

  const [query, setQuery] = useState(selectedEmp ? `${selectedEmp.name} (${selectedEmp.employeeCode})` : "");
  const [open, setOpen] = useState(false);
  const [triggerSearch, { data: dirData, isFetching }] = useLazySearchEmployeeDirectoryQuery();
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedEmp) {
      setQuery(`${selectedEmp.name} (${selectedEmp.employeeCode})`);
    } else if (!value) {
      setQuery("");
      setSelectedCache(null);
    }
  }, [selectedEmp, value]);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const selectedLabel = selectedEmp ? `${selectedEmp.name} (${selectedEmp.employeeCode})`.toLowerCase() : "";
  const trimmedQ = query.trim();
  const effectiveQ = trimmedQ.toLowerCase() === selectedLabel ? "" : trimmedQ;

  useEffect(() => {
    if (!useDirectory || !effectiveQ) return;
    const timer = setTimeout(() => {
      triggerSearch({
        search: effectiveQ,
        branchId,
        excludeSelf,
        limit: 15,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [useDirectory, effectiveQ, branchId, excludeSelf, triggerSearch]);

  const suggestions = useMemo(() => {
    if (!effectiveQ) return [];
    const lowerQ = effectiveQ.toLowerCase();
    const excludeSet = new Set(excludeCodes);

    if (useDirectory) {
      const list: EmployeeOption[] = Array.isArray(dirData?.data) ? dirData.data : [];
      return list.filter((e) => !excludeSet.has(e.employeeCode)).slice(0, 15);
    }

    return employees
      .filter((e) => {
        if (excludeSet.has(e.employeeCode)) return false;
        return (
          String(e.name || "").toLowerCase().includes(lowerQ) ||
          String(e.employeeCode || "").toLowerCase().includes(lowerQ) ||
          String(e.designation || "").toLowerCase().includes(lowerQ) ||
          String(e.department || "").toLowerCase().includes(lowerQ)
        );
      })
      .slice(0, 15);
  }, [useDirectory, dirData, employees, effectiveQ, excludeCodes]);

  const showDropdown = open && effectiveQ.length > 0;

  return (
    <div ref={wrapRef} className="position-relative">
      <div className="input-group">
        <input
          type="text"
          className={`form-control ${invalid ? "is-invalid" : ""}`}
          placeholder={placeholder}
          value={query}
          onFocus={() => {
            if (effectiveQ.length > 0) setOpen(true);
          }}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            setOpen(nextVal.trim().length > 0);
            if (!nextVal.trim()) {
              setSelectedCache(null);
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
              setQuery("");
              setSelectedCache(null);
              onChange(null);
              setOpen(false);
            }}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="dropdown-menu show w-100 shadow-lg border rounded-3 mt-1 p-1" style={{ maxHeight: "220px", overflowY: "auto", zIndex: 1080 }}>
          {useDirectory && isFetching ? (
            <div className="px-3 py-2 text-secondary small">Searching employees...</div>
          ) : suggestions.length === 0 ? (
            <div className="px-3 py-2 text-secondary small">No matching employee found for "{effectiveQ}"</div>
          ) : (
            suggestions.map((emp) => {
              const isSelected = emp.employeeCode === value;
              return (
                <button
                  key={emp.employeeCode}
                  type="button"
                  className={`dropdown-item rounded-2 d-flex align-items-center justify-content-between gap-2 py-2 ${isSelected ? "active" : ""}`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSelectedCache(emp);
                    onChange(emp);
                    setQuery(`${emp.name} (${emp.employeeCode})`);
                    setOpen(false);
                  }}
                >
                  <div className="text-truncate">
                    <div className="fw-semibold small text-truncate">{emp.name}</div>
                    {(emp.designation || emp.department) && (
                      <div className={`small text-truncate ${isSelected ? "text-white-50" : "text-secondary"}`} style={{ fontSize: "11px" }}>
                        {emp.designation || emp.department}
                        {emp.designation && emp.department ? ` • ${emp.department}` : ""}
                      </div>
                    )}
                  </div>
                  <span className={`badge rounded-pill font-monospace flex-shrink-0 ${isSelected ? "bg-white text-primary" : "bg-primary-subtle text-primary"}`}>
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

interface EmployeeMultiSearchSelectProps {
  employees?: EmployeeOption[];
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
  placeholder?: string;
  useDirectory?: boolean;
  branchId?: string;
  excludeCodes?: string[];
}

export const EmployeeMultiSearchSelect: React.FC<EmployeeMultiSearchSelectProps> = ({
  employees = [],
  selectedCodes,
  onChange,
  placeholder = "Type employee name or EMP ID to add...",
  useDirectory = false,
  branchId,
  excludeCodes = [],
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedCacheMap, setSelectedCacheMap] = useState<Record<string, EmployeeOption>>({});
  const [triggerSearch, { data: dirData, isFetching }] = useLazySearchEmployeeDirectoryQuery();
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (ev: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const trimmedQ = query.trim();

  useEffect(() => {
    if (!useDirectory || !trimmedQ) return;
    const timer = setTimeout(() => {
      triggerSearch({
        search: trimmedQ,
        branchId,
        limit: 15,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [useDirectory, trimmedQ, branchId, triggerSearch]);

  const suggestions = useMemo(() => {
    if (!trimmedQ) return [];
    const lowerQ = trimmedQ.toLowerCase();
    const skip = new Set([...selectedCodes, ...excludeCodes]);

    if (useDirectory) {
      const list: EmployeeOption[] = Array.isArray(dirData?.data) ? dirData.data : [];
      return list.filter((e) => !skip.has(e.employeeCode)).slice(0, 15);
    }

    return employees
      .filter((e) => {
        if (skip.has(e.employeeCode)) return false;
        return (
          String(e.name || "").toLowerCase().includes(lowerQ) ||
          String(e.employeeCode || "").toLowerCase().includes(lowerQ) ||
          String(e.designation || "").toLowerCase().includes(lowerQ) ||
          String(e.department || "").toLowerCase().includes(lowerQ)
        );
      })
      .slice(0, 15);
  }, [useDirectory, dirData, employees, trimmedQ, selectedCodes, excludeCodes]);

  const resolveSelectedMeta = (code: string): EmployeeOption => {
    return (
      employees.find((e) => e.employeeCode === code) ||
      selectedCacheMap[code] || { employeeCode: code, name: code }
    );
  };

  return (
    <div ref={wrapRef} className="position-relative">
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        value={query}
        onFocus={() => {
          if (trimmedQ.length > 0) setOpen(true);
        }}
        onChange={(e) => {
          const nextVal = e.target.value;
          setQuery(nextVal);
          setOpen(nextVal.trim().length > 0);
        }}
        autoComplete="off"
      />

      {open && trimmedQ.length > 0 && (
        <div className="dropdown-menu show w-100 shadow-lg border rounded-3 mt-1 p-1" style={{ maxHeight: "220px", overflowY: "auto", zIndex: 1080 }}>
          {useDirectory && isFetching ? (
            <div className="px-3 py-2 text-secondary small">Searching employees...</div>
          ) : suggestions.length === 0 ? (
            <div className="px-3 py-2 text-secondary small">No matching employee found for "{trimmedQ}"</div>
          ) : (
            suggestions.map((emp) => (
              <button
                key={emp.employeeCode}
                type="button"
                className="dropdown-item rounded-2 d-flex align-items-center justify-content-between gap-2 py-2"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setSelectedCacheMap((prev) => ({ ...prev, [emp.employeeCode]: emp }));
                  onChange([...selectedCodes, emp.employeeCode]);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <div className="text-truncate">
                  <div className="fw-semibold small text-truncate">{emp.name}</div>
                  {(emp.designation || emp.department) && (
                    <div className="small text-secondary text-truncate" style={{ fontSize: "11px" }}>
                      {emp.designation || emp.department}
                      {emp.designation && emp.department ? ` • ${emp.department}` : ""}
                    </div>
                  )}
                </div>
                <span className="badge rounded-pill font-monospace flex-shrink-0 bg-primary-subtle text-primary">
                  {emp.employeeCode}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {selectedCodes.length > 0 && (
        <div className="d-flex flex-wrap gap-1.5 mt-2">
          {selectedCodes.map((code) => {
            const meta = resolveSelectedMeta(code);
            return (
              <span
                key={code}
                className="badge rounded-pill bg-primary-subtle text-primary d-inline-flex align-items-center gap-1.5 px-2.5 py-1.5"
              >
                <span className="fw-semibold">{meta.name}</span>
                <span className="font-monospace opacity-75">({code})</span>
                <button
                  type="button"
                  className="btn-close btn-close-sm ms-1"
                  style={{ fontSize: "9px" }}
                  aria-label={`Remove ${meta.name}`}
                  onClick={() => onChange(selectedCodes.filter((c) => c !== code))}
                />
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EmployeeSearchSelect;
