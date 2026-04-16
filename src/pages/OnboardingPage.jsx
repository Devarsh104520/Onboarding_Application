import React, { useState } from 'react'
import { onboardingForms } from '../data/mockData'

const STATUS_FILTERS = ['All', 'Pending', 'Signed', 'Completed']

export default function OnboardingPage() {
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedForm, setSelectedForm] = useState(null)

  const filtered = onboardingForms.filter(f => {
    if (statusFilter === 'All') return true
    return f.status.toLowerCase() === statusFilter.toLowerCase()
  })

  const pending = onboardingForms.filter(f => f.status === 'pending').length
  const signed = onboardingForms.filter(f => f.status === 'signed').length
  const completed = onboardingForms.filter(f => f.status === 'completed').length

  return (
    <div className="onboarding-page">
      <h1 className="page-title">Onboarding Forms</h1>
      <p className="page-subtitle">
        Review and sign employee onboarding documents submitted according to company policy.
      </p>

      {/* Summary cards */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        <SummaryCard label="Pending Signature" count={pending} color="#F59E0B" bg="#fef3c7" />
        <SummaryCard label="Signed" count={signed} color="#3B82F6" bg="#dbeafe" />
        <SummaryCard label="Completed" count={completed} color="#22C55E" bg="#dcfce7" />
        <SummaryCard label="Total Forms" count={onboardingForms.length} color="#6B7280" bg="#f3f4f6" />
      </div>

      {/* Filter chips */}
      <div className="onboarding-filters">
        {STATUS_FILTERS.map(f => (
          <button
            key={f}
            className={`filter-chip${statusFilter === f ? ' active' : ''}`}
            onClick={() => setStatusFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="onboarding-table">
        <div className="ot-head">
          <div className="ot-head-cell">Form</div>
          <div className="ot-head-cell">Employee</div>
          <div className="ot-head-cell">Submitted</div>
          <div className="ot-head-cell">Due Date</div>
          <div className="ot-head-cell">Status</div>
          <div className="ot-head-cell">Action</div>
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
            No forms match this filter.
          </div>
        ) : (
          filtered.map(form => (
            <div key={form.id} className="ot-row">
              <div>
                <div className="ot-form-name">{form.formName}</div>
                <span className={`ot-category-tag cat-${form.category}`}>{form.category}</span>
                {form.required && (
                  <span style={{ marginLeft: 6, fontSize: 11, color: '#dc2626', fontWeight: 600 }}>
                    * Required
                  </span>
                )}
              </div>
              <div>
                <div className="ot-employee">{form.employeeName}</div>
                <div className="ot-employee-email">{form.employeeEmail}</div>
              </div>
              <div className="ot-date">{form.submittedDate}</div>
              <div className="ot-date" style={{ color: form.status === 'pending' ? '#dc2626' : undefined }}>
                {form.dueDate}
              </div>
              <div>
                <span className={`status-pill ${form.status}`}>
                  {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                </span>
              </div>
              <div>
                <button className="btn-view" onClick={() => setSelectedForm(form)}>
                  View
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Form detail modal */}
      {selectedForm && (
        <FormModal form={selectedForm} onClose={() => setSelectedForm(null)} />
      )}
    </div>
  )
}

function SummaryCard({ label, count, color, bg }) {
  return (
    <div style={{
      background: bg,
      border: `1px solid ${color}40`,
      borderRadius: 8,
      padding: '14px 20px',
      minWidth: 140,
      flex: '1 1 auto',
      maxWidth: 180,
    }}>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{count}</div>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: color, opacity: 0.85, marginTop: 2 }}>
        {label}
      </div>
    </div>
  )
}

function FormModal({ form, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 300
    }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff', borderRadius: 10, padding: '28px 32px',
          width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          animation: 'dropDown 0.2s ease'
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1B3472', marginBottom: 4 }}>
              {form.formName}
            </h2>
            <span className={`ot-category-tag cat-${form.category}`}>{form.category}</span>
            {form.required && (
              <span style={{ marginLeft: 8, fontSize: 11, color: '#dc2626', fontWeight: 600 }}>* Required</span>
            )}
          </div>
          <button onClick={onClose} style={{ fontSize: 20, color: '#718096', lineHeight: 1, padding: 4 }}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px', marginBottom: 20 }}>
          <ModalField label="Employee" value={form.employeeName} />
          <ModalField label="Email" value={form.employeeEmail} />
          <ModalField label="Submitted" value={form.submittedDate} />
          <ModalField label="Due Date" value={form.dueDate} />
          <ModalField
            label="Status"
            value={<span className={`status-pill ${form.status}`}>{form.status.charAt(0).toUpperCase() + form.status.slice(1)}</span>}
          />
          <ModalField label="Required" value={form.required ? 'Yes' : 'No'} />
        </div>

        <div style={{
          background: '#f8fafc', border: '1px dashed #CBD5E0',
          borderRadius: 8, padding: '20px', textAlign: 'center',
          color: '#718096', marginBottom: 20, fontSize: 13
        }}>
          📄 Form document preview would appear here
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{
            padding: '8px 20px', border: '1px solid #DDE2EC', borderRadius: 6,
            fontWeight: 600, color: '#4A5568'
          }}>
            Close
          </button>
          {form.status === 'pending' && (
            <button style={{
              padding: '8px 20px', background: '#1B3472', color: '#fff',
              borderRadius: 6, fontWeight: 600
            }}>
              ✍️ Sign Document
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function ModalField({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#718096', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13.5, color: '#1A202C' }}>{value}</div>
    </div>
  )
}
