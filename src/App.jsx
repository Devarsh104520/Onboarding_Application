import React, { useState } from 'react'
import TopNav from './components/TopNav'
import AddStaffModal from './components/AddStaffModal'
import StaffPage from './pages/StaffPage'
import OnboardingPage from './pages/OnboardingPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  const [activeTab, setActiveTab] = useState('staff')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleStaffCreated = () => {
    setRefreshKey(k => k + 1)
    setActiveTab('staff')
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'staff':       return <StaffPage searchQuery={searchQuery} refreshKey={refreshKey} />
      case 'onboarding':  return <OnboardingPage />
      case 'reports':     return <ReportsPage />
      case 'settings':    return <SettingsPage />
      default:            return null
    }
  }

  return (
    <>
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAddStaff={() => setShowAddModal(true)}
      />
      <div className="app-body">
        {renderPage()}
      </div>
      {showAddModal && (
        <AddStaffModal
          onClose={() => setShowAddModal(false)}
          onCreated={handleStaffCreated}
        />
      )}
    </>
  )
}
