import { useEffect, useState } from 'react'
import './App.css'

const AVATAR_PALETTES = [
  { bg: '#eef2ff', fg: '#4338ca' },
  { bg: '#ecfdf5', fg: '#047857' },
  { bg: '#fff7ed', fg: '#c2410c' },
  { bg: '#fdf2f8', fg: '#be185d' },
  { bg: '#eff6ff', fg: '#1d4ed8' },
  { bg: '#f5f3ff', fg: '#6d28d9' },
]

function getAvatarStyle(name) {
  const hash = name
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const palette = AVATAR_PALETTES[hash % AVATAR_PALETTES.length]
  return { backgroundColor: palette.bg, color: palette.fg }
}

function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function App() {
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [appliedDate, setAppliedDate] = useState('')
  const [status, setStatus] = useState('Applied')
  const [applications, setApplications] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchName, setSearchName] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!showForm) return
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        closeForm()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showForm])

  function resetFormFields() {
    setEditingId(null)
    setCompany('')
    setRole('')
    setAppliedDate('')
    setStatus('Applied')
  }

  function openAddForm() {
    resetFormFields()
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    resetFormFields()
  }

  function handleEdit(id) {
    const selectedApp = applications.find((app) => app.id === id)
    if (!selectedApp) return

    setEditingId(id)
    setCompany(selectedApp.company)
    setRole(selectedApp.role)
    setAppliedDate(selectedApp.appliedDate)
    setStatus(selectedApp.status)
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!company.trim() || !role.trim()) {
      alert('Company name and job role cannot be empty.')
      return
    }

    const cleanCompany = company.trim()
    const cleanRole = role.trim()

    if (appliedDate > today) {
      alert('Application date cannot be in the future.')
      return
    }

    if (editingId !== null) {
      setApplications(
        applications.map((app) =>
          app.id === editingId
            ? { ...app, company: cleanCompany, role: cleanRole, appliedDate, status }
            : app
        )
      )
    } else {
      const newApplication = {
        id: Date.now(),
        company: cleanCompany,
        role: cleanRole,
        appliedDate,
        status,
      }
      setApplications([...applications, newApplication])
    }

    closeForm()
  }

  function handleDelete(id) {
    if (confirm('Are you sure you want to delete this application?')) {
      setApplications(applications.filter((app) => app.id !== id))
    }
  }

  const filteredApplications = applications.filter((app) => {
    const matchesSearch = app.company
      .toLowerCase()
      .includes(searchName.toLowerCase())
    const matchesStatus =
      app.status === selectedStatus || selectedStatus === 'All'
    return matchesSearch && matchesStatus
  })

  const sortedApplications = [...filteredApplications].sort((a, b) => {
    if (sortOrder === 'newest') {
      return new Date(b.appliedDate) - new Date(a.appliedDate)
    }
    return new Date(a.appliedDate) - new Date(b.appliedDate)
  })

  const appliedCount = applications.filter((a) => a.status === 'Applied').length
  const interviewCount = applications.filter((a) => a.status === 'Interview').length
  const offerCount = applications.filter((a) => a.status === 'Offer').length
  const hasActiveFilters = searchName.trim() !== '' || selectedStatus !== 'All'

  return (
    <div className="app-shell">
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                <path d="M2 13h20" />
              </svg>
            </div>
            <div>
              <h1>ApplyTrack</h1>
              <p>Keep track of every job application in one place.</p>
            </div>
          </div>

          <button className="btn-primary" onClick={openAddForm}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add Application
          </button>
        </header>

        {/* Summary KPI Cards */}
        <section className="summary-grid" aria-label="Application overview">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Total Applications</span>
              <div className="stat-icon total" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6M8 13h8M8 17h5" />
                </svg>
              </div>
            </div>
            <p className="stat-value">{applications.length}</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Applied</span>
              <div className="stat-icon applied" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </div>
            </div>
            <p className="stat-value">{appliedCount}</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Interviews</span>
              <div className="stat-icon interview" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>
            </div>
            <p className="stat-value">{interviewCount}</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Offers</span>
              <div className="stat-icon offer" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <path d="m9 11 3 3L22 4" />
                </svg>
              </div>
            </div>
            <p className="stat-value">{offerCount}</p>
          </div>
        </section>

        {/* Applications Table Panel */}
        <section className="panel" aria-label="Applications list">
          <div className="panel-toolbar">
            <div className="panel-title-group">
              <h2>Applications</h2>
              <span className="count-pill">{sortedApplications.length}</span>
            </div>

            <div className="controls">
              <div className="search-field">
                <span className="search-icon" aria-hidden="true">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </span>
                <input
                  type="text"
                  className="control-input"
                  placeholder="Search company..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  aria-label="Search by company"
                />
              </div>

              <select
                className="control-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                className="control-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort by date"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {sortedApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                </svg>
              </div>
              <h3>
                {hasActiveFilters
                  ? 'No matching applications'
                  : 'No applications yet'}
              </h3>
              <p>
                {hasActiveFilters
                  ? 'Try adjusting your search query or status filter.'
                  : 'Start tracking your job hunt by adding your first application.'}
              </p>
              {hasActiveFilters ? (
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setSearchName('')
                    setSelectedStatus('All')
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <button className="btn-primary" onClick={openAddForm}>
                  Add your first application
                </button>
              )}
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job Role</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedApplications.map((app) => (
                    <tr key={app.id}>
                      <td>
                        <div className="company-cell">
                          <span
                            className="company-avatar"
                            style={getAvatarStyle(app.company)}
                            aria-hidden="true"
                          >
                            {app.company.charAt(0)}
                          </span>
                          <span className="company-name">{app.company}</span>
                        </div>
                      </td>
                      <td className="role-text">{app.role}</td>
                      <td className="date-text">{formatDate(app.appliedDate)}</td>
                      <td>
                        <span
                          className={`status-badge ${app.status.toLowerCase()}`}
                        >
                          <span className="status-dot" aria-hidden="true" />
                          {app.status}
                        </span>
                      </td>
                      <td className="col-actions">
                        <div className="row-actions">
                          <button
                            className="icon-btn edit"
                            onClick={() => handleEdit(app.id)}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                            Edit
                          </button>
                          <button
                            className="icon-btn delete"
                            onClick={() => handleDelete(app.id)}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M3 6h18" />
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm()
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-header">
              <h3 id="modal-title">
                {editingId !== null
                  ? 'Edit Application'
                  : 'Add New Application'}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={closeForm}
                aria-label="Close modal"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="company-input">Company Name</label>
                <input
                  id="company-input"
                  type="text"
                  placeholder="e.g. Stripe"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-field">
                <label htmlFor="role-input">Job Role</label>
                <input
                  id="role-input"
                  type="text"
                  placeholder="e.g. Frontend Developer Intern"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="date-input">Applied Date</label>
                  <input
                    id="date-input"
                    type="date"
                    value={appliedDate}
                    onChange={(e) => setAppliedDate(e.target.value)}
                    max={today}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="status-select">Status</label>
                  <select
                    id="status-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={closeForm}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId !== null
                    ? 'Update Application'
                    : 'Save Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
