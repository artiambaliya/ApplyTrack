import { useState } from 'react'
import './App.css'

function App() {

  // state variables

  const [company, setCompany] = useState("")

  const [role, setRole] = useState("")

  const [appliedDate, setAppliedDate] = useState("")

  const [status, setStatus] = useState('Applied')

  const [applications, setApplications] = useState([])

  const [showForm, setShowForm] = useState(false)

  const [editingId, setEditingId] = useState(null)

  const [searchName, setSearchName] = useState("")

  const [selectedStatus, setSelectedStatus] = useState("All")

  const [sortOrder, setSortOrder] = useState("newest")

  // functions

  function handleEdit(id) {

    // find id

    const selectedApp = applications.find((app) => app.id === id);

    // fill the form

    setEditingId(id);
    setCompany(selectedApp.company);
    setRole(selectedApp.role);
    setAppliedDate(selectedApp.appliedDate);
    setStatus(selectedApp.status);
    setShowForm(true)

  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      alert("Company name and job role cannot be empty.");
      return;
    }

    const cleanCompany = company.trim();
    const cleanRole = role.trim();

    const today = new Date().toISOString().split("T")[0];

    if (appliedDate > today) {
      alert("Application date cannot be in the future.");
      return;
    }

    const newApplication = {
      id: Date.now(),
      company: cleanCompany,
      role: cleanRole,
      appliedDate: appliedDate,
      status: status
    };

    if (editingId !== null) {
      setApplications(
        applications.map((app) =>
          app.id === editingId ?
            { ...app, company: cleanCompany, role: cleanRole, appliedDate, status }
            : app
        )
      );
    } else {
      setApplications([...applications, newApplication])
    }

    setEditingId(null);

    setCompany("");
    setRole("");
    setAppliedDate("");
    setStatus("Applied");

    setShowForm(false)
  }

  function handleDelete(id) {
    if (confirm("are you sure you want to delete this")) {
      setApplications(
        applications.filter((app) => app.id !== id)
      );
    }

  }
  const filteredApplications = applications.filter((app) => {
    return app.company.toLowerCase().includes(searchName.toLowerCase()) &&
      (app.status === selectedStatus || selectedStatus === "All")
  });


  const sortedApplications = [...filteredApplications].sort((a, b) => {
    if (sortOrder === "newest") {
      return new Date(b.appliedDate) - new Date(a.appliedDate);
    }

    return new Date(a.appliedDate) - new Date(b.appliedDate);
  });

  // ui

  return (
    <>
      <div className='app-container'>

        {/* header */}

        <header>
          <h1>ApplyTrack Dashboard</h1>
          <p>welcome to ApplyTrack.</p>
          <p>ApplyTrack helps user to checking their status and tracking applications.</p>
        </header>


        {/* section */}


        <section className='summary-section'>

          <h2>Application Overview</h2>

          <div className='summary-cards'>
            <div className='summary-card'>
              <h3>Total Application</h3>
              <p>{applications.length}</p>
            </div>

            <div className='summary-card'>
              <h3>Interviews</h3>
              <p>{applications.filter((app) => app.status === "Interview").length}</p>
            </div>

            <div className='summary-card'>
              <h3>Offers</h3>
              <p>{applications.filter((app) => app.status === "Offer").length}</p>
            </div>
          </div>

        </section>

        <section className='application-section'>

          <h2>Recent Applications</h2>

          {/* add btn */}

          <button
            className='add-button'
            onClick={() => setShowForm(!showForm)}
          >Add Application</button>

          {/* from */}

          {showForm && (
            <div className='application-form'>

              <h3>{editingId !== null ? "Edit Application" : "Add a New Application"}</h3>
              <form onSubmit={handleSubmit}>

                <label>Company Name</label>
                <input
                  type="text"
                  placeholder='Enter company name'
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required />

                <label>Job Role</label>
                <input
                  type="text"
                  placeholder='e.g. Fronted Developer Inter'
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required />

                <label>Application Date</label>
                <input
                  type="date"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  required />

                <label>Application Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}>
                  <option value="Applied">Applied</option>
                  <option value="Interview">Interview</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <button type='submit' className='add-button'>
                  Save Application
                </button>

              </form>

            </div>
          )}


          {/* seach box */}


          <input type="text"
            placeholder='search company...'
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)} />

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}>
            <option value="All">All</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}>
            <option value="newest">newest</option>
            <option value="oldest">oldest</option>
          </select>


          {/* table */}


          <div className='table-container'>

            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Role</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>

                {sortedApplications.length === 0 ?
                  (
                    <tr>
                      <td colSpan="5">no applications yet. click add applications to get started</td>
                    </tr>
                  ) : (
                    sortedApplications.map((app) => (
                      <tr key={app.id}>
                        <td>{app.company}
                          <button onClick={() => handleEdit(app.id)}>
                            {editingId === app.id ? "Editing..." : "Edit"}
                          </button>
                        </td>

                        <td>{app.role}</td>
                        <td>{app.appliedDate}</td>
                        <td>
                          <span className={`status-badge ${app.status.toLowerCase()}`}>
                            {app.status}
                          </span>
                        </td>

                        <td>
                          <button onClick={() => handleDelete(app.id)}>delete</button>
                        </td>
                      </tr>
                    ))
                  )}
              </tbody>
            </table>
          </div>

        </section>
      </div>
    </>
  );
}

export default App
