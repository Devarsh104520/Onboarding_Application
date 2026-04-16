import React, { useState, useRef, useEffect, useCallback } from 'react'

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="8.5" cy="8.5" r="5.75" />
    <line x1="13" y1="13" x2="18" y2="18" strokeLinecap="round" />
  </svg>
)

const SORT_OPTIONS = [
  { label: 'Last Name',  value: 'last_name' },
  { label: 'Date Added', value: 'date_added' },
  { label: 'Hire Date',  value: 'hire_date' },
  { label: 'Start Date', value: 'start_date' },
]

const STATUS_OPTIONS = [
  { label: 'Active Staff Only',     value: 'active' },
  { label: 'Inactive Staff Only',   value: 'inactive' },
  { label: 'Unemployed Staff Only', value: 'unemployed' },
  { label: 'All Staff',             value: 'all' },
]

const PER_PAGE = 10

function CustomSelect({ value, options, onChange, displayKey = 'label', valueKey = 'value' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const selected = options.find(o => o[valueKey] === value)

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  return (
    <div ref={ref} className={`custom-select${open ? ' open' : ''}`} onClick={() => setOpen(o => !o)}>
      <span>{selected ? selected[displayKey] : value}</span>
      <span className="cs-arrow">
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"
          style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0)' }}>
          <polyline points="2,4 6,8 10,4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {open && (
        <div className="cs-dropdown">
          {options.map(opt => (
            <div
              key={opt[valueKey]}
              className={`cs-option${value === opt[valueKey] ? ' selected' : ''}`}
              onClick={e => { e.stopPropagation(); onChange(opt[valueKey]); setOpen(false) }}
            >
              {opt[displayKey]}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProgressBar({ completed, total }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  const color = pct >= 80 ? '#22C55E' : pct >= 50 ? '#F59E0B' : '#EF4444'
  return (
    <div>
      <div className="progress-bar-wrap">
        <div className="progress-bar-fill" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <div className="progress-pct">{completed}/{total} completed ({pct}%)</div>
    </div>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
}

function StaffRow({ member, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const statusLabel = member.status.charAt(0).toUpperCase() + member.status.slice(1)
  const fullName = [member.firstName, member.middleName, member.lastName].filter(Boolean).join(' ')
  return (
    <div className="staff-row">
      <div className="staff-row-check">
        <input type="checkbox" />
      </div>

      <div className="staff-info">
        <div className="staff-name-row">
          <span className="staff-name">{fullName}</span>
          <span className={`status-badge ${member.status}`}>{statusLabel}</span>
          {member.employeeType && (
            <span className="staff-type-tag">{member.employeeType}</span>
          )}
        </div>
        <div className="staff-email">{member.email}</div>
        <div className="staff-meta-row">
          {member.jobTitle && <span className="staff-meta-tag">{member.jobTitle}</span>}
          {member.reportingManager && <span className="staff-meta-tag">Mgr: {member.reportingManager}</span>}
          {member.payRate && <span className="staff-meta-tag">${member.payRate}/hr</span>}
        </div>
        <div className="staff-dates">
          <div className="staff-date-item">
            <span className="date-label">Hire Date</span>
            <span className="date-value">{formatDate(member.hireDate)}</span>
          </div>
          <div className="staff-date-item">
            <span className="date-label">Start Date</span>
            <span className="date-value">{formatDate(member.startDate)}</span>
          </div>
          <div className="staff-date-item">
            <span className="date-label">Date Added</span>
            <span className="date-value">{formatDate(member.createdAt?.slice(0, 10))}</span>
          </div>
        </div>
        {(member.addressCity || member.addressState) && (
          <div className="staff-location">
            {[member.addressCity, member.addressState].filter(Boolean).join(', ')}
            {member.addressZip ? ` ${member.addressZip}` : ''}
          </div>
        )}
      </div>

      <div className="staff-forms-panel">
        {member.phone && (
          <div className="staff-detail-line">{member.phone}</div>
        )}
        {member.ssnLast4 && (
          <div className="staff-detail-line">SSN: XXX-XX-{member.ssnLast4}</div>
        )}
        {member.birthdate && (
          <div className="staff-detail-line">DOB: {formatDate(member.birthdate)}</div>
        )}
        {member.backgroundScreenCompany && (
          <div className="staff-detail-line" style={{ fontSize: '11.5px', color: '#718096' }}>BG: {member.backgroundScreenCompany}</div>
        )}
        <div className="staff-delete-area">
          {confirming ? (
            <div className="delete-confirm">
              <span className="delete-confirm-text">Delete this staff member?</span>
              <button className="btn-delete-yes" onClick={() => onDelete(member.id)}>Yes, Delete</button>
              <button className="btn-delete-no" onClick={() => setConfirming(false)}>Cancel</button>
            </div>
          ) : (
            <button className="btn-delete" onClick={() => setConfirming(true)}>Delete</button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function StaffPage({ searchQuery, refreshKey }) {
  const [sortBy, setSortBy] = useState('last_name')
  const [empStatus, setEmpStatus] = useState('active')
  const [page, setPage] = useState(1)
  const [localSearch, setLocalSearch] = useState('')
  const [staff, setStaff] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: PER_PAGE, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)

  const fetchStaff = useCallback(async () => {
    setLoading(true)
    const search = searchQuery || localSearch
    const params = new URLSearchParams({
      status: empStatus,
      sort: sortBy,
      order: 'asc',
      page: String(page),
      limit: String(PER_PAGE),
    })
    if (search) params.set('search', search)

    try {
      const res = await fetch(`/api/staff?${params}`)
      const json = await res.json()
      setStaff(json.data)
      setPagination(json.pagination)
    } catch {
      console.error('Failed to fetch staff')
    } finally {
      setLoading(false)
    }
  }, [empStatus, sortBy, page, searchQuery, localSearch, refreshKey])

  useEffect(() => { fetchStaff() }, [fetchStaff])

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/staff/${id}`, { method: 'DELETE' })
      if (res.ok) fetchStaff()
    } catch {
      console.error('Failed to delete staff member')
    }
  }

  const { total, totalPages } = pagination

  return (
    <div className="staff-page">
      {/* ── Sidebar ── */}
      <aside className="staff-sidebar">
        <h2 className="sidebar-title">Staff List</h2>

        <div className="filter-section">
          <span className="filter-label">Sort By</span>
          <CustomSelect value={sortBy} options={SORT_OPTIONS} onChange={v => { setSortBy(v); setPage(1) }} />
        </div>

        <div className="filter-section">
          <div className="filters-title">
            Filters
            {empStatus !== 'all' && <span className="filter-badge">ON</span>}
          </div>

          <div style={{ marginTop: 8 }}>
            <div className="filter-group-title">Employment Status</div>
            <div className="radio-group">
              {STATUS_OPTIONS.map(opt => (
                <label
                  key={opt.value}
                  className={`radio-option${empStatus === opt.value ? ' checked' : ''}`}
                >
                  <input
                    type="radio"
                    name="empStatus"
                    checked={empStatus === opt.value}
                    onChange={() => { setEmpStatus(opt.value); setPage(1) }}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <div className="staff-content">
        <div className="staff-content-header">
          <div className="pagination-controls">
            <span className="pagination-count">
              {total > 0 ? `${(page - 1) * PER_PAGE + 1}–${Math.min(page * PER_PAGE, total)}` : '0'} of {total}
            </span>
            <button className="btn-page" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>PREV</button>
            <button className="btn-page" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>NEXT</button>
            <button className="btn-page" onClick={() => setPage(totalPages)} disabled={page >= totalPages}>LAST</button>
          </div>

          <div className="staff-search-right">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search Staff"
              value={localSearch}
              onChange={e => { setLocalSearch(e.target.value); setPage(1) }}
            />
          </div>
        </div>

        <div className="staff-list">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: '#718096' }}>
              Loading staff...
            </div>
          ) : staff.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: '#718096' }}>
              No staff members found. Use "Quick Staff Actions" to add one.
            </div>
          ) : (
            staff.map(m => <StaffRow key={m.id} member={m} onDelete={handleDelete} />)
          )}
        </div>
      </div>
    </div>
  )
}
