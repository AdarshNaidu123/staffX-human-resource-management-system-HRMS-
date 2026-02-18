// HR Dashboard Component - Enhanced with Charts and Rich UI
import React, { useState, useEffect } from 'react'
import EmployeeProfile from './EmployeeProfile'
import Meetings from './Meetings'
import AIChatbot from './AIChatbot'
import api from '../services/api'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line
} from 'recharts'

// Debug logging
const debugLog = (...args) => {
    console.log('[HRDashboard]', ...args)
}

const HRDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('dashboard')
    const [employees, setEmployees] = useState([])
    const [leaves, setLeaves] = useState([])
    const [payslips, setPayslips] = useState([])
    const [meetings, setMeetings] = useState([])
    const [showModal, setShowModal] = useState(null)
    const [formData, setFormData] = useState({})
    const [logoPreview, setLogoPreview] = useState(null)
    const [error, setError] = useState(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const itemsPerPage = 5

    debugLog('HRDashboard rendering, activeTab:', activeTab)

    // Fetch data from backend
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)
                debugLog('Fetching data from backend')

                // Fetch all employees
                const employeesData = await api.getAllEmployees()
                setEmployees(employeesData || [])

                // Also update localStorage with fetched employees
                if (employeesData && employeesData.length > 0) {
                    localStorage.setItem('staffx_employees', JSON.stringify(employeesData))
                }

                // Fetch all leaves
                const leavesData = await api.getAllLeaves()
                setLeaves(leavesData || [])

                // Fetch all payslips
                const payslipsData = await api.getAllPayslips()
                setPayslips(payslipsData || [])

                // Fetch all meetings
                const meetingsData = await api.getAllMeetings()
                setMeetings(meetingsData || [])

                debugLog('Data fetched successfully')
            } catch (err) {
                console.error('Error fetching data from backend:', err)
                setError(err.message)
                // Fallback to localStorage data if available
                const storedEmployees = localStorage.getItem('staffx_employees')
                const storedEmployeesData = storedEmployees ? JSON.parse(storedEmployees) : []
                setEmployees(storedEmployeesData)
                setLeaves([])
                setPayslips([])
                setMeetings([])
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    // Chart data calculations
    const departmentData = employees.reduce((acc, emp) => {
        const dept = acc.find(d => d.name === emp.department)
        if (dept) {
            dept.value++
        } else {
            acc.push({ name: emp.department, value: 1 })
        }
        return acc
    }, [])

    const departmentColors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899']

    const employeeStatusData = [
        { name: 'Active', value: employees.filter(e => e.employmentStatus === 'Active').length, color: '#22c55e' },
        { name: 'On Leave', value: employees.filter(e => e.employmentStatus === 'On Leave').length, color: '#f59e0b' },
        { name: 'Inactive', value: employees.filter(e => e.employmentStatus === 'Inactive').length, color: '#ef4444' },
    ]

    const leaveStatusData = [
        { name: 'Approved', value: leaves.filter(l => l.status === 'Approved').length, color: '#22c55e' },
        { name: 'Pending', value: leaves.filter(l => l.status === 'Pending').length, color: '#f59e0b' },
        { name: 'Rejected', value: leaves.filter(l => l.status === 'Rejected').length, color: '#ef4444' },
    ]

    const monthlySalaryData = [
        { month: 'Jan', salary: 205000 },
        { month: 'Feb', salary: 215000 },
    ]

    // Calculate stats
    const pendingLeaves = leaves.filter(l => l.status === 'Pending').length
    const approvedLeaves = leaves.filter(l => l.status === 'Approved').length

    const handleApproveLeave = async (id) => {
        try {
            await api.updateLeaveStatus(id, 'Approved')
            // Refresh leaves from backend
            const updatedLeaves = await api.getAllLeaves()
            setLeaves(updatedLeaves || [])
        } catch (error) {
            console.error('Failed to approve leave:', error)
            alert('Failed to approve leave. Please try again.')
        }
    }

    const handleRejectLeave = async (id) => {
        try {
            await api.updateLeaveStatus(id, 'Rejected')
            // Refresh leaves from backend
            const updatedLeaves = await api.getAllLeaves()
            setLeaves(updatedLeaves || [])
        } catch (error) {
            console.error('Failed to reject leave:', error)
            alert('Failed to reject leave. Please try again.')
        }
    }

    const handleDelete = (type, id) => {
        if (confirm('Are you sure you want to delete this record?')) {
            switch (type) {
                case 'employee':
                    const updatedEmployees = employees.filter(e => e.employeeId !== id)
                    setEmployees(updatedEmployees)
                    localStorage.setItem('staffx_employees', JSON.stringify(updatedEmployees))
                    break
                case 'leave': setLeaves(leaves.filter(l => l.leaveId !== id)); break
                case 'payslip': setPayslips(payslips.filter(p => p.payslipId !== id)); break
            }
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (activeTab === 'employees') {
            try {
                // Clean up form data - remove undefined/null values and ensure required fields
                // Also exclude unnecessary fields that might cause issues
                const { employeeId, orgUnit, emergencyContact, ...cleanData } = formData

                const employeeData = {
                    ...cleanData,
                    name: cleanData.name,
                    email: cleanData.email,
                    phone: cleanData.phone,
                    role: cleanData.role,
                    department: cleanData.department,
                    designation: cleanData.designation || null,
                    dateOfJoining: cleanData.dateOfJoining,
                    dateOfBirth: cleanData.dateOfBirth || null,
                    address: cleanData.address || null,
                    employmentStatus: cleanData.employmentStatus || 'Active',
                    profilePhoto: cleanData.profilePhoto || null,
                    loginId: cleanData.loginId || null,
                    loginPassword: cleanData.loginPassword || null
                }

                console.log('Submitting employee data:', JSON.stringify(employeeData))

                // Call API to create employee
                const response = await api.createEmployee(employeeData)
                console.log('Employee created:', response)

                // Refresh employees list from database
                const employeesData = await api.getAllEmployees()
                setEmployees(employeesData || [])

                alert('Employee added successfully!')
            } catch (error) {
                console.error('Error adding employee:', error)
                console.error('Error response:', error.response?.data)
                alert('Failed to add employee: ' + (error.message || 'Unknown error'))
            }
        } else if (activeTab === 'payslips') {
            try {
                await api.generatePayslip(formData)

                // Refresh payslips list from database
                const payslipsData = await api.getAllPayslips()
                setPayslips(payslipsData || [])

                alert('Payslip generated successfully!')
            } catch (error) {
                console.error('Error generating payslip:', error)
                alert('Failed to generate payslip: ' + error.message)
            }
        }
        setShowModal(null)
        setFormData({})
    }

    const handleLogoUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onloadend = () => {
                const base64 = reader.result
                setLogoPreview(base64)
                localStorage.setItem('staffx_logo', base64)
            }
            reader.readAsDataURL(file)
        }
    }

    const updateEmployeeCredentials = (employeeId, loginId, loginPassword) => {
        const updatedEmployees = employees.map(emp =>
            emp.employeeId === employeeId ? { ...emp, loginId, loginPassword } : emp
        )
        setEmployees(updatedEmployees)
        localStorage.setItem('staffx_employees', JSON.stringify(updatedEmployees))
        alert('Login credentials updated successfully!')
    }

    const tabs = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'meetings', label: '📹 Meetings' },
        { id: 'profile', label: 'My Profile' },
        { id: 'employees', label: 'Employees' },
        { id: 'leaves', label: 'Leave Requests' },
        { id: 'payslips', label: 'Payslips' },
    ]

    const roles = ['Software Engineer', 'Product Manager', 'Designer', 'QA Engineer', 'DevOps Engineer', 'HR Manager', 'Sales Executive', 'Marketing Manager', 'Data Analyst', 'Other']
    const departments = ['Engineering', 'Product', 'Design', 'QA', 'HR', 'Sales', 'Marketing', 'Operations', 'Finance', 'Other']

    // Render content based on active tab
    const renderContent = () => {
        switch (activeTab) {
            case 'meetings':
                return <Meetings
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    meetings={meetings}
                    setMeetings={setMeetings}
                    showModal={showModal}
                    setShowModal={setShowModal}
                    formData={formData}
                    setFormData={setFormData}
                    user={user}
                />

            case 'profile':
                return <EmployeeProfile user={user} onBack={() => setActiveTab('dashboard')} showEditButton={true} onEdit={() => { setFormData(user); setShowModal('editProfile'); }} showPasswordChange={true} onPasswordChange={() => setShowModal('changePassword')} />

            case 'employees':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">Employee Management</h1>
                            <p className="page-subtitle">Manage all employees in your organization</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Employees ({employees.length})</h3>
                                <button className="btn btn-primary" onClick={() => setShowModal('employee')}>
                                    + Add Employee
                                </button>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Department</th><th>Joining Date</th><th>Status</th><th>Actions</th></tr>
                                    </thead>
                                    <tbody>
                                        {employees.map(emp => (
                                            <tr key={emp.employeeId}>
                                                <td>EMP{emp.employeeId}</td>
                                                <td>{emp.name}</td>
                                                <td>{emp.email}</td>
                                                <td>{emp.phone}</td>
                                                <td>{emp.role}</td>
                                                <td>{emp.department}</td>
                                                <td>{emp.dateOfJoining}</td>
                                                <td><span className={`badge ${emp.employmentStatus === 'Active' ? 'badge-success' : 'badge-warning'}`}>{emp.employmentStatus}</span></td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '5px' }}>
                                                        <button className="action-btn" onClick={() => { setFormData(emp); setShowModal('editEmployee'); }}>Edit</button>
                                                        <button className="action-btn action-btn-delete" onClick={() => handleDelete('employee', emp.employeeId)}>Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )

            case 'leaves':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">Leave Management</h1>
                            <p className="page-subtitle">Review and approve employee leave requests</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Leave Requests ({leaves.length})</h3>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead><tr><th>Employee</th><th>Type</th><th>Start Date</th><th>End Date</th><th>Reason</th><th>Applied Date</th><th>Status</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {leaves.map(leave => (
                                            <tr key={leave.leaveId}>
                                                <td>{leave.employee?.name}</td>
                                                <td>{leave.leaveType}</td>
                                                <td>{leave.startDate}</td>
                                                <td>{leave.endDate}</td>
                                                <td>{leave.reason}</td>
                                                <td>{leave.appliedDate}</td>
                                                <td><span className={`badge ${leave.status === 'Approved' ? 'badge-success' : leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>{leave.status}</span></td>
                                                <td>
                                                    {(leave.status === 'Pending' || leave.status === 'PENDING') && (
                                                        <>
                                                            <button className="action-btn action-btn-approve" onClick={() => handleApproveLeave(leave.leaveId)}>Approve</button>
                                                            <button className="action-btn action-btn-reject" onClick={() => handleRejectLeave(leave.leaveId)}>Reject</button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )

            case 'payslips':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">Payslip Management</h1>
                            <p className="page-subtitle">Generate and manage employee payslips</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Payslips ({payslips.length})</h3>
                                <button className="btn btn-primary" onClick={() => setShowModal('payslip')}>
                                    + Generate Payslip
                                </button>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead><tr><th>Employee</th><th>Month</th><th>Basic Salary</th><th>Deductions</th><th>Net Salary</th><th>Generated Date</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {payslips.map(p => (
                                            <tr key={p.payslipId}>
                                                <td>{p.employee?.name}</td>
                                                <td>{p.month}</td>
                                                <td>₹{p.basicSalary?.toLocaleString()}</td>
                                                <td>₹{p.deductions?.toLocaleString()}</td>
                                                <td>₹{p.netSalary?.toLocaleString()}</td>
                                                <td>{p.generatedDate}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '5px' }}>
                                                        <button className="action-btn" onClick={() => { setFormData(p); setShowModal('editPayslip'); }}>Edit</button>
                                                        <button className="action-btn action-btn-delete" onClick={() => handleDelete('payslip', p.payslipId)}>Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )

            case 'dashboard':
                return (
                    <>
                        {/* Welcome Header */}
                        <div className="dashboard-header">
                            <div className="welcome-content">
                                <h1 className="welcome-title">
                                    <span className="welcome-greeting">Hello, {user.name}! 👋</span>
                                </h1>
                                <p className="welcome-subtitle">Here's what's happening with your team today</p>
                            </div>
                            <div className="welcome-date">
                                <span className="date-label">Today</span>
                                <span className="date-value">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="stats-grid dashboard-stats">
                            <div className="stat-card stat-card-employees">
                                <div className="stat-icon">👥</div>
                                <div className="stat-content">
                                    <div className="stat-value">{employees.length}</div>
                                    <div className="stat-label">Total Employees</div>
                                </div>
                                <div className="stat-badge stat-badge-success">{employees.filter(e => e.employmentStatus === 'Active').length} Active</div>
                            </div>
                            <div className="stat-card stat-card-leaves">
                                <div className="stat-icon">📅</div>
                                <div className="stat-content">
                                    <div className="stat-value">{leaves.length}</div>
                                    <div className="stat-label">Leave Requests</div>
                                </div>
                                <div className="stat-badge">{pendingLeaves} Pending</div>
                            </div>
                            <div className="stat-card stat-card-payslips">
                                <div className="stat-icon">💰</div>
                                <div className="stat-content">
                                    <div className="stat-value">₹{(employees.reduce((acc, e) => acc + 50000, 0) / 100000).toFixed(1)}L</div>
                                    <div className="stat-label">Monthly Salary</div>
                                </div>
                                <div className="stat-badge stat-badge-success">Total</div>
                            </div>
                            <div className="stat-card stat-card-meetings">
                                <div className="stat-icon">📹</div>
                                <div className="stat-content">
                                    <div className="stat-value">{meetings.length}</div>
                                    <div className="stat-label">Meetings</div>
                                </div>
                                <div className="stat-badge stat-badge-info">This Week</div>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="dashboard-charts">
                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">🏢</span>
                                        Department Distribution
                                    </h3>
                                </div>
                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <PieChart>
                                            <Pie
                                                data={departmentData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={70}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {departmentData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={departmentColors[index % departmentColors.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">📊</span>
                                        Employee Status
                                    </h3>
                                </div>
                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <PieChart>
                                            <Pie
                                                data={employeeStatusData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={70}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {employeeStatusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Quick Info Section */}
                        <div className="dashboard-items">
                            <div className="card item-card">
                                <div className="card-header item-header">
                                    <h3 className="card-title">
                                        <span className="item-icon">📅</span>
                                        Pending Leave Requests
                                    </h3>
                                    <button className="btn btn-view-all" onClick={() => setActiveTab('leaves')}>View All →</button>
                                </div>
                                <div className="item-list">
                                    {leaves.filter(l => l.status === 'Pending').slice(0, 3).map(leave => (
                                        <div key={leave.leaveId} className="item-row">
                                            <div className="item-info">
                                                <span className="item-title">{leave.employee?.name}</span>
                                                <span className="item-meta">
                                                    <span className="item-date">📅 {leave.startDate} - {leave.endDate}</span>
                                                    <span className="item-type">{leave.leaveType}</span>
                                                </span>
                                            </div>
                                            <span className="status-pill status-pending">{leave.status}</span>
                                        </div>
                                    ))}
                                    {leaves.filter(l => l.status === 'Pending').length === 0 && (
                                        <div className="empty-item">No pending leave requests</div>
                                    )}
                                </div>
                            </div>

                            <div className="card item-card">
                                <div className="card-header item-header">
                                    <h3 className="card-title">
                                        <span className="item-icon">👥</span>
                                        Recent Employees
                                    </h3>
                                    <button className="btn btn-view-all" onClick={() => setActiveTab('employees')}>View All →</button>
                                </div>
                                <div className="item-list">
                                    {employees.slice(0, 3).map(emp => (
                                        <div key={emp.employeeId} className="item-row">
                                            <div className="item-info">
                                                <span className="item-title">{emp.name}</span>
                                                <span className="item-meta">
                                                    <span className="item-project">{emp.role}</span>
                                                    <span className="item-project">{emp.department}</span>
                                                </span>
                                            </div>
                                            <span className={`status-pill ${emp.employmentStatus === 'Active' ? 'status-completed' : 'status-pending'}`}>
                                                {emp.employmentStatus}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="card quick-actions-card">
                            <div className="card-header">
                                <h3 className="card-title">
                                    <span className="quick-icon">⚡</span>
                                    Quick Actions
                                </h3>
                            </div>
                            <div className="quick-actions-grid">
                                <button className="quick-action-btn" onClick={() => setActiveTab('employees')}>
                                    <span className="quick-icon-large">👤</span>
                                    <span className="quick-label">Add Employee</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('leaves')}>
                                    <span className="quick-icon-large">📅</span>
                                    <span className="quick-label">Leave Requests</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('payslips')}>
                                    <span className="quick-icon-large">💰</span>
                                    <span className="quick-label">Generate Payslip</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('meetings')}>
                                    <span className="quick-icon-large">📹</span>
                                    <span className="quick-label">Schedule Meeting</span>
                                </button>
                            </div>
                        </div>
                    </>
                )

            default:
                return <div style={{ padding: '20px' }}><p>Page not found</p></div>
        }
    }

    return (
        <div className="app">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <img src="/src/Staffx.png" alt="StaffX Logo" className="sidebar-logo-img" />
                    <div className="sidebar-subtitle">HR Portal</div>
                </div>
                <nav>
                    <ul className="sidebar-nav">
                        {tabs.map(tab => (
                            <li key={tab.id}>
                                <a
                                    href="#"
                                    className={activeTab === tab.id ? 'active' : ''}
                                    onClick={(e) => { e.preventDefault(); setActiveTab(tab.id) }}
                                >
                                    {tab.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a href="#" onClick={(e) => { e.preventDefault(); onLogout() }} className="logout-link">
                                Logout
                            </a>
                        </li>
                    </ul>
                </nav>
                <div className="user-info">
                    <div className="user-avatar">{user.name.charAt(0)}</div>
                    <div className="user-details">
                        <div className="user-name">{user.name}</div>
                        <div className="user-role">HR</div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {renderContent()}
            </main>

            {/* Add Employee Modal with Enhanced UI */}
            {showModal === 'employee' && (
                <div className="modal-overlay" onClick={() => setShowModal(null)}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">👤</span>
                                <div>
                                    <h2>Add New Employee</h2>
                                    <p className="modal-subtitle">Enter employee details</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Personal Information</h3>
                                <div className="form-group" style={{ textAlign: 'center', marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                        <span className="label-icon">📷</span> Profile Photo
                                    </label>
                                    <div style={{
                                        width: '100px',
                                        height: '100px',
                                        borderRadius: '50%',
                                        backgroundColor: '#e5e7eb',
                                        margin: '0 auto',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        overflow: 'hidden',
                                        border: '2px solid #d1d5db'
                                    }}>
                                        {formData.profilePhoto ? (
                                            <img
                                                src={formData.profilePhoto}
                                                alt="Profile"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <span style={{ fontSize: '36px', color: '#9ca3af' }}>👤</span>
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setFormData({ ...formData, profilePhoto: reader.result });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        style={{ marginTop: '10px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">👤</span> Name *</label>
                                    <input type="text" className="form-input" required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Enter full name" />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📧</span> Email *</label>
                                    <input type="email" className="form-input" required value={formData.email || ''} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="Enter email address" />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📱</span> Phone *</label>
                                    <input type="tel" className="form-input" required value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="Enter phone number" />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🎂</span> Date of Birth</label>
                                    <input type="date" className="form-input" value={formData.dateOfBirth || ''} onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🏠</span> Address</label>
                                    <input type="text" className="form-input" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Enter address" />
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Work Information</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💼</span> Role *</label>
                                        <select className="form-input" required value={formData.role || ''} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                            <option value="">Select Role</option>
                                            {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🏢</span> Department *</label>
                                        <select className="form-input" required value={formData.department || ''} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                                            <option value="">Select Department</option>
                                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💼</span> Designation</label>
                                        <input type="text" className="form-input" value={formData.designation || ''} onChange={e => setFormData({ ...formData, designation: e.target.value })} placeholder="e.g., Software Engineer" />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">📅</span> Date of Joining *</label>
                                        <input type="date" className="form-input" required value={formData.dateOfJoining || ''} onChange={e => setFormData({ ...formData, dateOfJoining: e.target.value })} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">✅</span> Employment Status</label>
                                    <select className="form-input" required value={formData.employmentStatus || 'Active'} onChange={e => setFormData({ ...formData, employmentStatus: e.target.value })}>
                                        <option value="Active">Active</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Login Credentials</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">🔑</span> Login ID *</label>
                                        <input type="text" className="form-input" required onChange={e => setFormData({ ...formData, loginId: e.target.value })} placeholder="Enter login ID" />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🔒</span> Login Password *</label>
                                        <input type="password" className="form-input" required onChange={e => setFormData({ ...formData, loginPassword: e.target.value })} placeholder="Enter password" />
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>➕</span> Add Employee
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Profile Modal with Locked Email and Employee ID */}
            {showModal === 'editProfile' && (
                <div className="modal-overlay" onClick={() => { setShowModal(null); setFormData({}); }}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">👤</span>
                                <div>
                                    <h2>Edit My Profile</h2>
                                    <p className="modal-subtitle">Update your profile information</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => { setShowModal(null); setFormData({}); }}>×</button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            // Update user in localStorage
                            localStorage.setItem('staffx_user', JSON.stringify(formData));
                            alert('Profile updated successfully! Please log in again to see changes.');
                            setShowModal(null);
                            setFormData({});
                        }} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Personal Information</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">🆔</span> Employee ID</label>
                                    <input type="text" className="form-input" required value={formData.id || formData.employeeId || ''} disabled style={{ backgroundColor: '#e5e7eb', cursor: 'not-allowed' }} />
                                    <small style={{ color: '#6b7280', fontSize: '11px' }}>Employee ID cannot be changed</small>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">👤</span> Name</label>
                                    <input type="text" className="form-input" required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📧</span> Email</label>
                                    <input type="email" className="form-input" required value={formData.email || ''} disabled style={{ backgroundColor: '#e5e7eb', cursor: 'not-allowed' }} />
                                    <small style={{ color: '#6b7280', fontSize: '11px' }}>Email cannot be changed</small>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📱</span> Phone</label>
                                    <input type="tel" className="form-input" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">🎂</span> Date of Birth</label>
                                        <input type="date" className="form-input" value={formData.dateOfBirth || ''} onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🏠</span> Address</label>
                                        <input type="text" className="form-input" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Employment Information</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💼</span> Role</label>
                                        <select className="form-input" value={formData.role || ''} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                            <option value="hr">HR</option>
                                            <option value="manager">Manager</option>
                                            <option value="employee">Employee</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🏢</span> Department</label>
                                        <input type="text" className="form-input" value={formData.department || ''} onChange={e => setFormData({ ...formData, department: e.target.value })} />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">📅</span> Date of Joining</label>
                                        <input type="date" className="form-input" value={formData.dateOfJoining || ''} onChange={e => setFormData({ ...formData, dateOfJoining: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">✅</span> Employment Status</label>
                                        <select className="form-input" value={formData.employmentStatus || 'Active'} onChange={e => setFormData({ ...formData, employmentStatus: e.target.value })}>
                                            <option value="Active">Active</option>
                                            <option value="On Leave">On Leave</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Emergency Contact</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">🆘</span> Emergency Contact</label>
                                    <input type="text" className="form-input" value={formData.emergencyContact || ''} onChange={e => setFormData({ ...formData, emergencyContact: e.target.value })} />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(null); setFormData({}); }}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>💾</span> Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Employee Modal */}
            {showModal === 'editEmployee' && (
                <div className="modal-overlay" onClick={() => { setShowModal(null); setFormData({}); }}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">✏️</span>
                                <div>
                                    <h2>Edit Employee</h2>
                                    <p className="modal-subtitle">Update employee information</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => { setShowModal(null); setFormData({}); }}>×</button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            // Update employee via API
                            api.updateEmployee(formData.employeeId, formData)
                                .then(() => {
                                    // Refresh employees list from database
                                    return api.getAllEmployees();
                                })
                                .then(employeesData => {
                                    setEmployees(employeesData || []);
                                    alert('Employee updated successfully!');
                                })
                                .catch(error => {
                                    console.error('Error updating employee:', error);
                                    alert('Failed to update employee. Please try again.');
                                });
                            setShowModal(null);
                            setFormData({});
                        }} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Employee Details</h3>
                                <div className="form-group" style={{ textAlign: 'center', marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '10px' }}>
                                        <span className="label-icon">📷</span> Profile Photo
                                    </label>
                                    <div style={{
                                        width: '100px',
                                        height: '100px',
                                        borderRadius: '50%',
                                        backgroundColor: '#e5e7eb',
                                        margin: '0 auto',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        overflow: 'hidden',
                                        border: '2px solid #d1d5db'
                                    }}>
                                        {formData.profilePhoto ? (
                                            <img
                                                src={formData.profilePhoto}
                                                alt="Profile"
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <span style={{ fontSize: '36px', color: '#9ca3af' }}>👤</span>
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setFormData({ ...formData, profilePhoto: reader.result });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                        style={{ marginTop: '10px' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🆔</span> Employee ID</label>
                                    <input type="number" className="form-input" value={formData.employeeId || ''} onChange={e => setFormData({ ...formData, employeeId: parseInt(e.target.value) })} required disabled style={{ backgroundColor: '#e5e7eb', cursor: 'not-allowed' }} />
                                    <small style={{ color: '#6b7280', fontSize: '11px' }}>Employee ID cannot be changed</small>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">👤</span> Name</label>
                                    <input type="text" className="form-input" required value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📧</span> Email</label>
                                    <input type="email" className="form-input" required value={formData.email || ''} disabled style={{ backgroundColor: '#e5e7eb', cursor: 'not-allowed' }} />
                                    <small style={{ color: '#6b7280', fontSize: '11px' }}>Email cannot be changed</small>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📱</span> Phone</label>
                                    <input type="tel" className="form-input" required value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🎂</span> Date of Birth</label>
                                    <input type="date" className="form-input" value={formData.dateOfBirth || ''} onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🏠</span> Address</label>
                                    <input type="text" className="form-input" value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Enter address" />
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Work Information</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💼</span> Role</label>
                                        <select className="form-input" required value={formData.role || ''} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                            <option value="">Select Role</option>
                                            {roles.map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🏢</span> Department</label>
                                        <select className="form-input" required value={formData.department || ''} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                                            <option value="">Select Department</option>
                                            {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💼</span> Designation</label>
                                        <input type="text" className="form-input" value={formData.designation || ''} onChange={e => setFormData({ ...formData, designation: e.target.value })} placeholder="e.g., Software Engineer" />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">�</span> Date of Joining</label>
                                        <input type="date" className="form-input" required value={formData.dateOfJoining || ''} onChange={e => setFormData({ ...formData, dateOfJoining: e.target.value })} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">✅</span> Employment Status</label>
                                    <select className="form-input" required value={formData.employmentStatus || 'Active'} onChange={e => setFormData({ ...formData, employmentStatus: e.target.value })}>
                                        <option value="Active">Active</option>
                                        <option value="On Leave">On Leave</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Login Credentials</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">🔑</span> Login ID</label>
                                        <input type="text" className="form-input" required value={formData.loginId || ''} onChange={e => setFormData({ ...formData, loginId: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">🔒</span> Login Password</label>
                                        <input type="password" className="form-input" required value={formData.loginPassword || ''} onChange={e => setFormData({ ...formData, loginPassword: e.target.value })} />
                                        <small style={{ color: '#6b7280', fontSize: '11px' }}>HR can update employee password here</small>
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(null); setFormData({}); }}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>💾</span> Update Employee
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showModal === 'payslip' && (
                <div className="modal-overlay" onClick={() => setShowModal(null)}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">💰</span>
                                <div>
                                    <h2>Generate Payslip</h2>
                                    <p className="modal-subtitle">Create a new employee payslip</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Employee Details</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">👤</span> Employee</label>
                                    <select className="form-input" required onChange={e => {
                                        const emp = employees.find(emp => emp.employeeId === parseInt(e.target.value));
                                        setFormData({ ...formData, employeeId: parseInt(e.target.value), employee: emp });
                                    }}>
                                        <option value="">Select Employee</option>
                                        {employees.map(emp => <option key={emp.employeeId} value={emp.employeeId}>{emp.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📅</span> Month</label>
                                    <input type="text" className="form-input" placeholder="e.g., January 2024" required onChange={e => setFormData({ ...formData, month: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-section">
                                <h3 className="form-section-title">Salary Details</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">💵</span> Basic Salary</label>
                                        <input type="number" className="form-input" placeholder="50000" required onChange={e => setFormData({ ...formData, basicSalary: parseInt(e.target.value) })} />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">📉</span> Deductions</label>
                                        <input type="number" className="form-input" placeholder="5000" required onChange={e => setFormData({ ...formData, deductions: parseInt(e.target.value) })} />
                                    </div>
                                </div>
                            </div>

                            {/* Extra Deductions Section */}
                            <div className="form-section">
                                <h3 className="form-section-title">Extra Deductions (Optional)</h3>
                                <div className="form-group">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            const newDeductions = formData.extraDeductions ? [...formData.extraDeductions, { name: '', amount: 0 }] : [{ name: '', amount: 0 }];
                                            setFormData({ ...formData, extraDeductions: newDeductions });
                                        }}
                                        style={{ marginBottom: '10px' }}
                                    >
                                        + Add Extra Deduction
                                    </button>
                                </div>
                                {formData.extraDeductions && formData.extraDeductions.map((deduction, index) => (
                                    <div key={index} className="form-row" style={{ marginBottom: '10px' }}>
                                        <div className="form-group">
                                            <input
                                                type="text"
                                                className="form-input"
                                                placeholder="Deduction name (e.g., Tax, Insurance)"
                                                value={deduction.name}
                                                onChange={(e) => {
                                                    const newDeductions = [...formData.extraDeductions];
                                                    newDeductions[index].name = e.target.value;
                                                    setFormData({ ...formData, extraDeductions: newDeductions });
                                                }}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <input
                                                type="number"
                                                className="form-input"
                                                placeholder="Amount"
                                                value={deduction.amount}
                                                onChange={(e) => {
                                                    const newDeductions = [...formData.extraDeductions];
                                                    newDeductions[index].amount = parseInt(e.target.value) || 0;
                                                    setFormData({ ...formData, extraDeductions: newDeductions });
                                                }}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            className="btn btn-danger"
                                            onClick={() => {
                                                const newDeductions = formData.extraDeductions.filter((_, i) => i !== index);
                                                setFormData({ ...formData, extraDeductions: newDeductions });
                                            }}
                                            style={{ padding: '8px 12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>💰</span> Generate Payslip
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Payslip Modal */}
            {showModal === 'editPayslip' && (
                <div className="modal-overlay" onClick={() => { setShowModal(null); setFormData({}); }}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">💰</span>
                                <div>
                                    <h2>Edit Payslip</h2>
                                    <p className="modal-subtitle">Update payslip information</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => { setShowModal(null); setFormData({}); }}>×</button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            const updatedPayslips = payslips.map(p =>
                                p.payslipId === formData.payslipId ? formData : p
                            );
                            setPayslips(updatedPayslips);
                            setShowModal(null);
                            setFormData({});
                            alert('Payslip updated successfully!');
                        }} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Payslip Details</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">👤</span> Employee</label>
                                    <select className="form-input" required value={formData.employee?.employeeId || formData.employeeId || ''} onChange={e => {
                                        const emp = employees.find(emp => emp.employeeId === parseInt(e.target.value));
                                        setFormData({ ...formData, employeeId: parseInt(e.target.value), employee: emp });
                                    }}>
                                        <option value="">Select Employee</option>
                                        {employees.map(emp => <option key={emp.employeeId} value={emp.employeeId}>{emp.name}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📅</span> Month</label>
                                    <input type="text" className="form-input" placeholder="e.g., January 2024" required value={formData.month || ''} onChange={e => setFormData({ ...formData, month: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">💵</span> Basic Salary</label>
                                    <input type="number" className="form-input" placeholder="50000" required value={formData.basicSalary || ''} onChange={e => setFormData({ ...formData, basicSalary: parseInt(e.target.value) })} />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📉</span> Deductions</label>
                                    <input type="number" className="form-input" placeholder="5000" required value={formData.deductions || ''} onChange={e => setFormData({ ...formData, deductions: parseInt(e.target.value) })} />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(null); setFormData({}); }}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>💾</span> Update Payslip
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Password Change Modal for HR */}
            {showModal === 'changePassword' && (
                <div className="modal-overlay" onClick={() => { setShowModal(null); setFormData({}); }}>
                    <div className="modal meeting-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">🔐</span>
                                <div>
                                    <h2>Change Login Password</h2>
                                    <p className="modal-subtitle">Update your login credentials</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => { setShowModal(null); setFormData({}); }}>×</button>
                        </div>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            if (formData.newPassword !== formData.confirmPassword) {
                                alert('New password and confirm password do not match!');
                                return;
                            }
                            // Update password in localStorage
                            const currentUser = JSON.parse(localStorage.getItem('staffx_user') || '{}');
                            currentUser.loginPassword = formData.newPassword;
                            localStorage.setItem('staffx_user', JSON.stringify(currentUser));
                            alert('Password changed successfully!');
                            setShowModal(null);
                            setFormData({});
                        }} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Password Details</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">🔑</span> Current Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        required
                                        value={formData.currentPassword || ''}
                                        onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
                                        placeholder="Enter current password"
                                    />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">🔒</span> New Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        required
                                        value={formData.newPassword || ''}
                                        onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                                        placeholder="Enter new password"
                                    />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">✅</span> Confirm New Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        required
                                        value={formData.confirmPassword || ''}
                                        onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(null); setFormData({}); }}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>🔐</span> Change Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <AIChatbot />
        </div>
    )
}

export default HRDashboard
