// Manager Dashboard Component - Updated with Projects Management
import { useState, useEffect } from 'react'
import EmployeeProfile from './EmployeeProfile'
import ManagerProjects from './ManagerProjects'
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
    Cell
} from 'recharts'

const ManagerDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('dashboard')
    const [employees, setEmployees] = useState([])
    const [leaves, setLeaves] = useState([])
    const [efforts, setEfforts] = useState([])
    const [meetings, setMeetings] = useState([])
    const [showModal, setShowModal] = useState(null)
    const [formData, setFormData] = useState({})
    const [currentPage, setCurrentPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [employeeProfile, setEmployeeProfile] = useState(null)
    const itemsPerPage = 5

    // Fetch data from backend
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)

                // Fetch manager's employee details to get profile photo (only if valid numeric ID)
                if (user?.id && !isNaN(parseInt(user.id))) {
                    try {
                        const employeeData = await api.getEmployeeById(parseInt(user.id))
                        if (employeeData) {
                            setEmployeeProfile(employeeData)
                        }
                    } catch (empError) {
                        console.log('Could not fetch employee data:', empError)
                    }
                }

                // Fetch all employees
                const employeesData = await api.getAllEmployees()
                setEmployees(employeesData || [])

                // Also update localStorage with fetched employees
                if (employeesData && employeesData.length > 0) {
                    localStorage.setItem('staffx_employees', JSON.stringify(employeesData))
                }

                // Fetch leaves - try by manager first, then all if empty or invalid ID
                const managerId = user?.id;
                const isValidManagerId = managerId && !isNaN(parseInt(managerId));

                try {
                    let leavesData;
                    if (isValidManagerId) {
                        leavesData = await api.getLeavesByManager(parseInt(managerId));
                    }

                    if (!leavesData || leavesData.length === 0) {
                        // If no results from manager, try all leaves
                        leavesData = await api.getAllLeaves();
                    }
                    setLeaves(leavesData || []);
                } catch (leavesError) {
                    console.log('Error fetching leaves:', leavesError);
                    // Fallback to all leaves on error
                    const leavesData = await api.getAllLeaves();
                    setLeaves(leavesData || []);
                }

                // Fetch efforts - try by manager first, then all if empty or invalid ID
                try {
                    let effortsData;
                    if (isValidManagerId) {
                        effortsData = await api.getEffortsByManager(parseInt(managerId));
                    }

                    if (!effortsData || effortsData.length === 0) {
                        // If no results from manager, try all efforts
                        effortsData = await api.getAllEfforts();
                    }
                    setEfforts(effortsData || []);
                } catch (effortsError) {
                    console.log('Error fetching efforts:', effortsError);
                    // Fallback to all efforts on error
                    const effortsData = await api.getAllEfforts();
                    setEfforts(effortsData || []);
                }

                // Fetch all meetings
                const meetingsData = await api.getAllMeetings()
                setMeetings(meetingsData || [])
            } catch (error) {
                console.error('Failed to fetch data from backend:', error)
                // Fallback to localStorage data if available
                const storedEmployees = localStorage.getItem('staffx_employees')
                const storedEmployeesData = storedEmployees ? JSON.parse(storedEmployees) : []
                setEmployees(storedEmployeesData)
                setLeaves([])
                setEfforts([])
                setMeetings([])
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    // Calculate chart data
    const employeeEffortsData = employees.map(emp => ({
        name: emp.name.split(' ')[0],
        hours: efforts.filter(e => e.employee?.employeeId === emp.employeeId).reduce((acc, e) => acc + e.hoursWorked, 0)
    }))

    const projectStatusData = [
        { name: 'Not Started', value: 1, color: '#f59e0b' },
        { name: 'In Progress', value: 2, color: '#3b82f6' },
        { name: 'Completed', value: 1, color: '#22c55e' },
    ]

    // Pagination for efforts
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentEfforts = efforts.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(efforts.length / itemsPerPage)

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

    const handleApproveEffort = async (id) => {
        try {
            await api.updateEffortStatus(id, 'Approved');
            setEfforts(efforts.map(e => e.effortId === id ? { ...e, status: 'Approved' } : e));
        } catch (error) {
            console.error('Failed to approve effort:', error);
            alert('Failed to approve effort. Please try again.');
        }
    }

    const handleRejectEffort = async (id) => {
        try {
            await api.updateEffortStatus(id, 'Rejected');
            setEfforts(efforts.map(e => e.effortId === id ? { ...e, status: 'Rejected' } : e));
        } catch (error) {
            console.error('Failed to reject effort:', error);
            alert('Failed to reject effort. Please try again.');
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if (activeTab === 'leaves') {
            const newLeave = {
                leaveId: Date.now(),
                employee: employees.find(emp => emp.employeeId === parseInt(formData.employeeId)),
                ...formData,
                status: 'Pending',
                appliedDate: new Date().toISOString().split('T')[0]
            }
            setLeaves([...leaves, newLeave])
        }
        setShowModal(null)
        setFormData({})
    }

    const tabs = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'meetings', label: '📹 Meetings' },
        { id: 'profile', label: 'My Profile' },
        { id: 'employees', label: 'Team Members' },
        { id: 'projects', label: 'Projects' },
        { id: 'leaves', label: 'Leave Approvals' },
        { id: 'efforts', label: 'Effort Approvals' },
    ]

    const leaveTypes = ['Casual Leave', 'Sick Leave', 'Annual Leave', 'Work From Home', 'Emergency Leave']

    // Calculate stats
    const pendingLeaves = leaves.filter(l => l.status === 'Pending').length
    const pendingEfforts = efforts.filter(e => e.status === 'PENDING').length
    const approvedEfforts = efforts.filter(e => e.status === 'Approved').length

    // Employee tracking data for graphs
    const employeeTrackingData = employees.map(emp => {
        const empEfforts = efforts.filter(e => e.employee?.employeeId === emp.employeeId);
        const totalHours = empEfforts.reduce((acc, e) => acc + (e.hoursWorked || 0), 0);
        const completedTasks = empEfforts.filter(e => e.status === 'Approved').length;
        const pendingTasks = empEfforts.filter(e => e.status === 'PENDING').length;
        return {
            name: emp.name.split(' ')[0],
            totalHours,
            completedTasks,
            pendingTasks,
            avgHoursPerDay: empEfforts.length > 0 ? (totalHours / Math.max(1, new Set(empEfforts.map(e => e.workDate)).size)).toFixed(1) : 0
        };
    });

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
                return <EmployeeProfile user={user} onBack={() => setActiveTab('dashboard')} showPasswordChange={true} onPasswordChange={() => setShowModal('changePassword')} />

            case 'projects':
                return <ManagerProjects user={user} onBack={() => setActiveTab('dashboard')} />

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
                                    <div className="stat-label">Team Members</div>
                                </div>
                                <div className="stat-badge">In your team</div>
                            </div>
                            <div className="stat-card stat-card-leaves">
                                <div className="stat-icon">📅</div>
                                <div className="stat-content">
                                    <div className="stat-value">{pendingLeaves}</div>
                                    <div className="stat-label">Pending Leaves</div>
                                </div>
                                <div className="stat-badge">Awaiting approval</div>
                            </div>
                            <div className="stat-card stat-card-efforts">
                                <div className="stat-icon">⏱️</div>
                                <div className="stat-content">
                                    <div className="stat-value">{pendingEfforts}</div>
                                    <div className="stat-label">Pending Efforts</div>
                                </div>
                                <div className="stat-badge">To review</div>
                            </div>
                            <div className="stat-card stat-card-meetings">
                                <div className="stat-icon">📹</div>
                                <div className="stat-content">
                                    <div className="stat-value">{meetings.length}</div>
                                    <div className="stat-label">Meetings</div>
                                </div>
                                <div className="stat-badge stat-badge-info">Upcoming</div>
                            </div>
                        </div>

                        {/* Charts Section */}
                        <div className="dashboard-charts">
                            {/* Employee Tracking Bar Chart */}
                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">📊</span>
                                        Team Hours Overview
                                    </h3>
                                </div>
                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <BarChart data={employeeTrackingData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                                            <YAxis stroke="#6b7280" fontSize={12} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                            />
                                            <Bar dataKey="totalHours" name="Total Hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Project Status Pie Chart */}
                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">🎯</span>
                                        Project Status Overview
                                    </h3>
                                </div>
                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <PieChart>
                                            <Pie
                                                data={projectStatusData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                outerRadius={70}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {projectStatusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Upcoming Items Section */}
                        <div className="dashboard-items">
                            {/* Upcoming Meetings */}
                            <div className="card item-card">
                                <div className="card-header item-header">
                                    <h3 className="card-title">
                                        <span className="item-icon">📹</span>
                                        Upcoming Meetings
                                    </h3>
                                    <button className="btn btn-view-all" onClick={() => setActiveTab('meetings')}>View All →</button>
                                </div>
                                <div className="item-list">
                                    {meetings.slice(0, 3).map(meeting => (
                                        <div key={meeting.meetingId} className="item-row">
                                            <div className="item-info">
                                                <span className="item-title">{meeting.meetingTitle}</span>
                                                <span className="item-meta">
                                                    <span className="item-date">📅 {meeting.meetingDate}</span>
                                                    <span className="item-time">⏰ {meeting.startTime} - {meeting.endTime}</span>
                                                </span>
                                            </div>
                                            <a href={meeting.meetingLink} target="_blank" rel="noreferrer" className="btn btn-join">
                                                Join Meeting
                                            </a>
                                        </div>
                                    ))}
                                    {meetings.length === 0 && (
                                        <div className="empty-item">No upcoming meetings</div>
                                    )}
                                </div>
                            </div>

                            {/* Pending Tasks */}
                            <div className="card item-card">
                                <div className="card-header item-header">
                                    <h3 className="card-title">
                                        <span className="item-icon">✅</span>
                                        Pending Tasks
                                    </h3>
                                    <button className="btn btn-view-all" onClick={() => setActiveTab('efforts')}>View All →</button>
                                </div>
                                <div className="item-list">
                                    {efforts.filter(e => e.status !== 'Approved').slice(0, 3).map(task => (
                                        <div key={task.effortId} className="item-row">
                                            <div className="item-info">
                                                <span className="item-title">{task.taskDescription}</span>
                                                <span className="item-meta">
                                                    <span className="item-project">👤 {task.employee?.name}</span>
                                                    <span className="item-hours">⏱️ {task.hoursWorked} hours</span>
                                                </span>
                                            </div>
                                            <span className={`status-pill ${task.status === 'Approved' ? 'status-completed' : 'status-pending'}`}>
                                                {task.status}
                                            </span>
                                        </div>
                                    ))}
                                    {efforts.filter(e => e.status !== 'Approved').length === 0 && (
                                        <div className="empty-item">No pending tasks</div>
                                    )}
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
                                <button className="quick-action-btn" onClick={() => setActiveTab('profile')}>
                                    <span className="quick-icon-large">👤</span>
                                    <span className="quick-label">My Profile</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('employees')}>
                                    <span className="quick-icon-large">👥</span>
                                    <span className="quick-label">Team Members</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('projects')}>
                                    <span className="quick-icon-large">📁</span>
                                    <span className="quick-label">Projects</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('leaves')}>
                                    <span className="quick-icon-large">📅</span>
                                    <span className="quick-label">Leave Approvals</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('efforts')}>
                                    <span className="quick-icon-large">⏱️</span>
                                    <span className="quick-label">Effort Approvals</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('meetings')}>
                                    <span className="quick-icon-large">📹</span>
                                    <span className="quick-label">Meetings</span>
                                </button>
                            </div>
                        </div>
                    </>
                )

            case 'employees':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">Team Members</h1>
                            <p className="page-subtitle">View all team members and their details</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Team Members ({employees.length})</h3>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Department</th></tr>
                                    </thead>
                                    <tbody>
                                        {employees.map(emp => (
                                            <tr key={emp.employeeId}>
                                                <td>EMP{emp.employeeId}</td>
                                                <td>{emp.name}</td>
                                                <td>{emp.email}</td>
                                                <td>{emp.role}</td>
                                                <td>{emp.department}</td>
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
                            <h1 className="page-title">Leave Approvals</h1>
                            <p className="page-subtitle">Review and approve employee leave requests</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Leave Requests ({leaves.length})</h3>
                                <button className="btn btn-primary" onClick={() => setShowModal('leave')}>
                                    + Request Leave
                                </button>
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
                                                        <div className="actions">
                                                            <button className="action-btn action-btn-view" onClick={() => handleApproveLeave(leave.leaveId)}>Approve</button>
                                                            <button className="action-btn action-btn-delete" onClick={() => handleRejectLeave(leave.leaveId)}>Reject</button>
                                                        </div>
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

            case 'efforts':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">Effort Approvals</h1>
                            <p className="page-subtitle">Review and approve employee effort logs</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">All Effort Logs ({efforts.length})</h3>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead><tr><th>Employee</th><th>Date</th><th>Hours</th><th>Task Description</th><th>Status</th><th>Actions</th></tr></thead>
                                    <tbody>
                                        {currentEfforts.map(effort => (
                                            <tr key={effort.effortId}>
                                                <td>{effort.employee?.name}</td>
                                                <td>{effort.workDate}</td>
                                                <td>{effort.hoursWorked} hours</td>
                                                <td>{effort.taskDescription}</td>
                                                <td><span className={`badge ${effort.status === 'Approved' ? 'badge-success' : effort.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>{effort.status}</span></td>
                                                <td>
                                                    {(effort.status === 'PENDING' || effort.status === 'Pending') && (
                                                        <div className="actions">
                                                            <button className="action-btn action-btn-view" onClick={() => handleApproveEffort(effort.effortId)}>Approve</button>
                                                            <button className="action-btn action-btn-delete" onClick={() => handleRejectEffort(effort.effortId)}>Reject</button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {/* Pagination */}
                            </div>
                            {totalPages > 1 && (
                                <div className="pagination" style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '20px',
                                    borderTop: '1px solid #e5e7eb'
                                }}>
                                    <div>
                                        Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, efforts.length)} of {efforts.length} efforts
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            Previous Page
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next Page
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )

            default:
                return null
        }
    }

    return (
        <div className="app">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <img src="/src/Staffx.png" alt="StaffX Logo" className="sidebar-logo-img" />
                    <div className="sidebar-subtitle">Manager Portal</div>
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
                    <div className="user-avatar manager-avatar">
                        {(employeeProfile?.profilePhoto || user.profilePhoto) ? (
                            <img src={employeeProfile?.profilePhoto || user.profilePhoto} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            user.name.charAt(0)
                        )}
                    </div>
                    <div className="user-details">
                        <div className="user-name">{user.name}</div>
                        <div className="user-role">Manager</div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {renderContent()}

                {/* Modal for Leave Request */}
                {showModal === 'leave' && (
                    <div className="modal-overlay" onClick={() => setShowModal(null)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Request Leave</h2>
                                <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Leave Type</label>
                                    <select
                                        value={formData.leaveType || ''}
                                        onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Leave Type</option>
                                        {leaveTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={formData.startDate || ''}
                                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={formData.endDate || ''}
                                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Reason</label>
                                    <textarea
                                        value={formData.reason || ''}
                                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                        placeholder="Enter reason for leave"
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary">Submit Request</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Password Change Modal */}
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
            </main>
            <AIChatbot />
        </div>
    )
}

export default ManagerDashboard
