import React, { useState, useRef, useEffect } from 'react'

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="8.5" cy="8.5" r="5.75" />
    <line x1="13" y1="13" x2="18" y2="18" strokeLinecap="round" />
  </svg>
)

const ChevronIcon = ({ open }) => (
  <svg
    width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"
    style={{ transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
  >
    <polyline points="2,4 6,8 10,4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const UserIcon = () => (
  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="10" cy="7" r="3.5" />
    <path d="M3 17c0-3.3 3.1-6 7-6s7 2.7 7 6" strokeLinecap="round" />
  </svg>
)

export default function TopNav({ activeTab, setActiveTab, searchQuery, setSearchQuery, onAddStaff }) {
  const [quickOpen, setQuickOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const quickRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (quickRef.current && !quickRef.current.contains(e.target)) setQuickOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const tabs = ['staff', 'onboarding', 'reports', 'settings']

  return (
    <nav className="topnav">
      {/* Left: Logo + Search */}
      <img src="/ces-logo.jpg" alt="CES" className="topnav-logo" />

      <div className="topnav-search">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search Staff Members"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Center: Tabs */}
      <div className="topnav-tabs">
        {tabs.map(tab => (
          <button
            key={tab}
            className={`nav-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Right: Quick Actions + Profile */}
      <div className="topnav-actions">
        {/* Quick Staff Actions */}
        <div className="dropdown-wrap" ref={quickRef}>
          <button className="btn-quick-actions" onClick={() => setQuickOpen(o => !o)}>
            Quick Staff Actions
            <ChevronIcon open={quickOpen} />
          </button>
          {quickOpen && (
            <div className="dropdown-menu" style={{ minWidth: 220 }}>
              <button className="dropdown-item" onClick={() => { setQuickOpen(false); onAddStaff() }}>
                <span className="di-icon">👤</span> Add Staff Member
              </button>
              <button className="dropdown-item">
                <span className="di-icon">📤</span> Bulk Import Staff
              </button>
              <button className="dropdown-item">
                <span className="di-icon">🔄</span> Bulk Update Staff
              </button>
            </div>
          )}
        </div>

        {/* Account Profile */}
        <div className="dropdown-wrap" ref={profileRef}>
          <button className="btn-profile" onClick={() => setProfileOpen(o => !o)}>
            <div className="avatar">A</div>
            <span>Admin</span>
            <ChevronIcon open={profileOpen} />
          </button>
          {profileOpen && (
            <div className="dropdown-menu" style={{ minWidth: 230, right: 0 }}>
              <div className="dropdown-profile-header">
                <div className="avatar lg">A</div>
                <div>
                  <div className="dph-name">Admin User</div>
                  <div className="dph-email">admin@cesgroup.com</div>
                </div>
              </div>
              <button className="dropdown-item">
                <span className="di-icon"><UserIcon /></span> My Profile
              </button>
              <button className="dropdown-item">
                <span className="di-icon">⚙️</span> Account Settings
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item" style={{ color: '#dc2626' }}>
                <span className="di-icon">🚪</span> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
