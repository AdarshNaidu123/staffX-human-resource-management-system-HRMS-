// Employee Dashboard Component - Updated with Profile, Projects, Graphs, and Upcoming Items
import React, { useState, useEffect } from 'react'
import EmployeeProfile from './EmployeeProfile'
import Projects from './Projects'
import Meetings from './Meetings'
import AIChatbot from './AIChatbot'
import { jsPDF } from 'jspdf'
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

const EmployeeDashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('dashboard')
    const [leaves, setLeaves] = useState([])
    const [payslips, setPayslips] = useState([])
    const [efforts, setEfforts] = useState([])
    const [meetings, setMeetings] = useState([])
    const [showModal, setShowModal] = useState(null)
    const [formData, setFormData] = useState({})
    const [currentPage, setCurrentPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [employeeProfile, setEmployeeProfile] = useState(null)
    const [taskLoading, setTaskLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    // Get current month for default
    const currentMonth = new Date().toLocaleString('default', { month: 'long' }) + ' ' + new Date().getFullYear()
    const itemsPerPage = 5

    // Fetch data from backend
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)

                // Fetch employee details to get profile photo
                if (user?.id) {
                    const employeeData = await api.getEmployeeById(user.id)
                    if (employeeData) {
                        setEmployeeProfile(employeeData)
                    }
                }

                // Fetch leaves for this employee
                if (user?.id) {
                    const leavesData = await api.getLeavesByEmployee(user.id)
                    setLeaves(leavesData || [])
                }
                // Fetch payslips for this employee
                if (user?.id) {
                    const payslipsData = await api.getPayslipsByEmployee(user.id)
                    setPayslips(payslipsData || [])
                }
                // Fetch efforts for this employee
                if (user?.id) {
                    const effortsData = await api.getEffortsByEmployee(user.id)
                    setEfforts(effortsData || [])
                }
                // Fetch meetings
                const meetingsData = await api.getAllMeetings()
                setMeetings(meetingsData || [])
            } catch (error) {
                console.error('Failed to fetch data from backend:', error)
                // Fallback to empty arrays on error
                setLeaves([])
                setPayslips([])
                setEfforts([])
                setMeetings([])
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [user?.id])

    // Prepare chart data
    const effortChartData = [
        { name: 'Jan', hours: efforts.filter(e => e.month === 'January 2024').reduce((acc, e) => acc + e.hours, 0) },
        { name: 'Feb', hours: efforts.filter(e => e.month === 'February 2024').reduce((acc, e) => acc + e.hours, 0) },
    ]

    const projectStatusData = [
        { name: 'Completed', value: 2, color: '#22c55e' },
        { name: 'In Progress', value: 2, color: '#3b82f6' },
        { name: 'Pending', value: 1, color: '#f59e0b' },
    ]

    // Pagination for efforts
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentEfforts = efforts.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(efforts.length / itemsPerPage)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (activeTab === 'leaves') {
            try {
                // Save leave to backend
                const newLeave = await api.applyLeave({
                    leaveType: formData.leaveType,
                    startDate: formData.startDate,
                    endDate: formData.endDate,
                    reason: formData.reason,
                    employeeId: user?.id
                })
                // Refresh leaves from backend
                const updatedLeaves = await api.getLeavesByEmployee(user.id)
                setLeaves(updatedLeaves || [])
            } catch (error) {
                console.error('Failed to apply leave:', error)
                alert('Failed to apply leave. Please try again.')
            }
        } else if (activeTab === 'efforts') {
            try {
                // Save effort to backend
                await api.logEffort({
                    task: formData.task,
                    project: formData.project,
                    hours: formData.hours,
                    employeeId: user?.id
                })
                // Refresh efforts from backend
                const updatedEfforts = await api.getEffortsByEmployee(user.id)
                setEfforts(updatedEfforts || [])
            } catch (error) {
                console.error('Failed to log effort:', error)
                alert('Failed to log effort. Please try again.')
            }
        }
        setShowModal(null)
        setFormData({})
    }

    const downloadPayslip = (payslip) => {
        // Create PDF payslip
        const doc = new jsPDF()

        // Add logo image
        try {
            doc.addImage('/src/Staffx.png', 'PNG', 80, 10, 50, 20)
        } catch (e) {
            // If logo fails to load, just use text
            doc.setFontSize(24)
            doc.setTextColor(40, 40, 40)
            doc.text('StaffX PAYSLIP', 105, 25, { align: 'center' })
        }

        // Header
        doc.setFontSize(18)
        doc.setTextColor(40, 40, 40)
        doc.text('PAYSLIP', 105, 40, { align: 'center' })

        doc.setFontSize(12)
        doc.setTextColor(100, 100, 100)
        doc.text('Employee Salary Statement', 105, 48, { align: 'center' })

        // Line
        doc.setDrawColor(200, 200, 200)
        doc.line(20, 55, 190, 55)

        // Employee Info
        doc.setFontSize(14)
        doc.setTextColor(40, 40, 40)
        doc.text('Employee Details', 20, 65)

        doc.setFontSize(11)
        doc.setTextColor(60, 60, 60)
        doc.text(`Employee Name: ${user.name}`, 20, 75)
        doc.text(`Email: ${user.email}`, 20, 82)
        doc.text(`Pay Period: ${payslip.month}`, 20, 89)
        doc.text(`Generated Date: ${payslip.generatedDate}`, 20, 96)

        // Earnings Section
        doc.setFontSize(14)
        doc.setTextColor(40, 40, 40)
        doc.text('Earnings', 20, 115)

        doc.setDrawColor(200, 200, 200)
        doc.line(20, 118, 190, 118)

        doc.setFontSize(11)
        doc.setTextColor(60, 60, 60)
        doc.text('Basic Salary', 20, 126)
        doc.text(`₹${payslip.basicSalary?.toLocaleString()}`, 170, 126, { align: 'right' })

        doc.setFontSize(12)
        doc.setTextColor(40, 40, 40)
        doc.text('Total Earnings', 20, 136)
        doc.text(`₹${payslip.basicSalary?.toLocaleString()}`, 170, 136, { align: 'right' })

        // Deductions Section
        doc.setFontSize(14)
        doc.setTextColor(40, 40, 40)
        doc.text('Deductions', 20, 152)

        doc.setDrawColor(200, 200, 200)
        doc.line(20, 155, 190, 155)

        doc.setFontSize(11)
        doc.setTextColor(60, 60, 60)
        doc.text('Tax & Other Deductions', 20, 163)
        doc.text(`₹${payslip.deductions?.toLocaleString()}`, 170, 163, { align: 'right' })

        doc.setFontSize(12)
        doc.setTextColor(40, 40, 40)
        doc.text('Total Deductions', 20, 173)
        doc.text(`₹${payslip.deductions?.toLocaleString()}`, 170, 173, { align: 'right' })

        // Net Salary
        doc.setDrawColor(200, 200, 200)
        doc.line(20, 183, 190, 183)

        doc.setFontSize(16)
        doc.setTextColor(34, 197, 94) // Green color
        doc.text('NET SALARY', 20, 195)
        doc.text(`₹${payslip.netSalary?.toLocaleString()}`, 170, 195, { align: 'right' })

        // Footer
        doc.setFontSize(10)
        doc.setTextColor(150, 150, 150)
        doc.text('This is a computer-generated document. No signature required.', 105, 280, { align: 'center' })

        // Save the PDF
        doc.save(`payslip-${payslip.month.replace(' ', '-')}.pdf`)
    }

    const leaveTypes = ['Casual Leave', 'Sick Leave', 'Annual Leave', 'Work From Home', 'Emergency Leave']
    const projects = ['Website Redesign', 'Mobile App', 'API Development', 'Database Migration', 'Security Audit', 'Customer Portal', 'Internal Tools', 'Other']
    const statusOptions = ['Pending', 'In Progress', 'Completed']

    const tabs = [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'meetings', label: '📹 Meetings' },
        { id: 'profile', label: 'My Profile' },
        { id: 'leaves', label: 'My Leaves' },
        { id: 'payslips', label: 'Payslips' },
        { id: 'efforts', label: 'My Efforts' },
        { id: 'projects', label: 'My Projects' },
    ]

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

            case 'calendar':
                return <div className="page-header"><h1 className="page-title">Calendar</h1><p className="page-subtitle">View your calendar</p></div>

            case 'projects':
                return <Projects user={user} onBack={() => setActiveTab('dashboard')} />

            case 'dashboard':
                return (
                    <>
                        {/* Welcome Header */}
                        <div className="dashboard-header">
                            <div className="welcome-content">
                                <h1 className="welcome-title">
                                    <span className="welcome-greeting">
                                        {(employeeProfile?.profilePhoto || user.profilePhoto) && (
                                            <img
                                                src={employeeProfile?.profilePhoto || user.profilePhoto}
                                                alt={user.name}
                                                style={{
                                                    width: '50px',
                                                    height: '50px',
                                                    borderRadius: '50%',
                                                    objectFit: 'cover',
                                                    marginRight: '12px',
                                                    verticalAlign: 'middle'
                                                }}
                                            />
                                        )}
                                        Hello, {user.name}! 👋
                                    </span>
                                </h1>
                                <p className="welcome-subtitle">Here's what's happening with your work today</p>
                            </div>
                            <div className="welcome-date">
                                <span className="date-label">Today</span>
                                <span className="date-value">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="stats-grid dashboard-stats">
                            <div className="stat-card stat-card-leaves">
                                <div className="stat-icon">📅</div>
                                <div className="stat-content">
                                    <div className="stat-value">{leaves.length}</div>
                                    <div className="stat-label">Total Leaves</div>
                                </div>
                                <div className="stat-badge">{leaves.filter(l => l.status === 'Pending').length} pending</div>
                            </div>
                            <div className="stat-card stat-card-payslips">
                                <div className="stat-icon">💰</div>
                                <div className="stat-content">
                                    <div className="stat-value">{payslips.length}</div>
                                    <div className="stat-label">Payslips</div>
                                </div>
                                <div className="stat-badge stat-badge-success">Available</div>
                            </div>
                            <div className="stat-card stat-card-efforts">
                                <div className="stat-icon">⏱️</div>
                                <div className="stat-content">
                                    <div className="stat-value">{efforts.length}</div>
                                    <div className="stat-label">Efforts Logged</div>
                                </div>
                                <div className="stat-badge">{efforts.filter(e => e.status === 'Completed').length} completed</div>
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
                            {/* Efforts Bar Chart */}
                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">📊</span>
                                        Monthly Efforts (Hours)
                                    </h3>
                                </div>
                                <div className="chart-container">
                                    <ResponsiveContainer width="100%" height={220}>
                                        <BarChart data={effortChartData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                                            <YAxis stroke="#6b7280" fontSize={12} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                            />
                                            <Bar dataKey="hours" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Project Status Pie Chart */}
                            <div className="card chart-card">
                                <div className="card-header">
                                    <h3 className="card-title">
                                        <span className="chart-icon">🎯</span>
                                        Project Status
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

                            {/* Upcoming Tasks */}
                            <div className="card item-card">
                                <div className="card-header item-header">
                                    <h3 className="card-title">
                                        <span className="item-icon">✅</span>
                                        Pending Tasks
                                    </h3>
                                    <button className="btn btn-view-all" onClick={() => setActiveTab('efforts')}>View All →</button>
                                </div>
                                <div className="item-list">
                                    {efforts.filter(e => e.status !== 'Completed').slice(0, 3).map(task => (
                                        <div key={task.taskId} className="item-row">
                                            <div className="item-info">
                                                <span className="item-title">{task.task}</span>
                                                <span className="item-meta">
                                                    <span className="item-project">📁 {task.project}</span>
                                                    <span className="item-hours">⏱️ {task.hours} hours</span>
                                                </span>
                                            </div>
                                            <span className={`status-pill ${task.status === 'In Progress' ? 'status-in-progress' : 'status-pending'}`}>
                                                {task.status}
                                            </span>
                                        </div>
                                    ))}
                                    {efforts.filter(e => e.status !== 'Completed').length === 0 && (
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
                                <button className="quick-action-btn" onClick={() => setActiveTab('leaves')}>
                                    <span className="quick-icon-large">📅</span>
                                    <span className="quick-label">Apply Leave</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('payslips')}>
                                    <span className="quick-icon-large">💰</span>
                                    <span className="quick-label">Payslips</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('efforts')}>
                                    <span className="quick-icon-large">⏱️</span>
                                    <span className="quick-label">Log Effort</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('projects')}>
                                    <span className="quick-icon-large">📁</span>
                                    <span className="quick-label">Projects</span>
                                </button>
                                <button className="quick-action-btn" onClick={() => setActiveTab('meetings')}>
                                    <span className="quick-icon-large">📹</span>
                                    <span className="quick-label">Meetings</span>
                                </button>
                            </div>
                        </div>
                    </>
                )

            case 'leaves':
                return (
                    <>
                        <div className="page-header">
                            <h1 className="page-title">My Leaves</h1>
                            <p className="page-subtitle">Apply and track your leave requests</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Leave Requests ({leaves.length})</h3>
                                <button className="btn btn-primary" onClick={() => setShowModal('leave')}>
                                    + Apply Leave
                                </button>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Type</th>
                                            <th>Start Date</th>
                                            <th>End Date</th>
                                            <th>Reason</th>
                                            <th>Applied Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {leaves.map(leave => (
                                            <tr key={leave.leaveId}>
                                                <td>{leave.leaveType}</td>
                                                <td>{leave.startDate}</td>
                                                <td>{leave.endDate}</td>
                                                <td>{leave.reason}</td>
                                                <td>{leave.appliedDate}</td>
                                                <td>
                                                    <span className={`badge ${leave.status === 'Approved' ? 'badge-success' : leave.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                                        {leave.status}
                                                    </span>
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
                            <h1 className="page-title">My Payslips</h1>
                            <p className="page-subtitle">View and download your salary slips</p>
                        </div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Available Payslips ({payslips.length})</h3>
                            </div>
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Month</th>
                                            <th>Basic Salary</th>
                                            <th>Deductions</th>
                                            <th>Net Salary</th>
                                            <th>Generated Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payslips.map(p => (
                                            <tr key={p.payslipId}>
                                                <td>{p.month}</td>
                                                <td>₹{p.basicSalary?.toLocaleString()}</td>
                                                <td>₹{p.deductions?.toLocaleString()}</td>
                                                <td><strong>₹{p.netSalary?.toLocaleString()}</strong></td>
                                                <td>{p.generatedDate}</td>
                                                <td>
                                                    <button className="action-btn action-btn-view" onClick={() => downloadPayslip(p)}>
                                                        Download
                                                    </button>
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
                            <h1 className="page-title">Monthly Task Sheet</h1>
                            <p className="page-subtitle">Track your monthly tasks and project work</p>
                        </div>

                        {/* Year and Month Selector */}
                        <div className="month-filter">
                            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                                <div>
                                    <label style={{ marginRight: '8px', fontWeight: '500' }}>Select Year:</label>
                                    <select
                                        value={formData.selectedYear || new Date().getFullYear()}
                                        onChange={(e) => setFormData({ ...formData, selectedYear: parseInt(e.target.value), selectedMonth: '' })}
                                        className="month-dropdown"
                                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                    >
                                        <option value={new Date().getFullYear()}>{new Date().getFullYear()}</option>
                                        <option value={new Date().getFullYear() - 1}>{new Date().getFullYear() - 1}</option>
                                        <option value={new Date().getFullYear() - 2}>{new Date().getFullYear() - 2}</option>
                                        <option value={new Date().getFullYear() - 3}>{new Date().getFullYear() - 3}</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ marginRight: '8px', fontWeight: '500' }}>Select Month:</label>
                                    <select
                                        value={formData.selectedMonth || ''}
                                        onChange={(e) => setFormData({ ...formData, selectedMonth: e.target.value })}
                                        className="month-dropdown"
                                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                                        disabled={!formData.selectedYear}
                                    >
                                        <option value="">-- Select Month --</option>
                                        <option value={`January ${formData.selectedYear || new Date().getFullYear()}`}>January</option>
                                        <option value={`February ${formData.selectedYear || new Date().getFullYear()}`}>February</option>
                                        <option value={`March ${formData.selectedYear || new Date().getFullYear()}`}>March</option>
                                        <option value={`April ${formData.selectedYear || new Date().getFullYear()}`}>April</option>
                                        <option value={`May ${formData.selectedYear || new Date().getFullYear()}`}>May</option>
                                        <option value={`June ${formData.selectedYear || new Date().getFullYear()}`}>June</option>
                                        <option value={`July ${formData.selectedYear || new Date().getFullYear()}`}>July</option>
                                        <option value={`August ${formData.selectedYear || new Date().getFullYear()}`}>August</option>
                                        <option value={`September ${formData.selectedYear || new Date().getFullYear()}`}>September</option>
                                        <option value={`October ${formData.selectedYear || new Date().getFullYear()}`}>October</option>
                                        <option value={`November ${formData.selectedYear || new Date().getFullYear()}`}>November</option>
                                        <option value={`December ${formData.selectedYear || new Date().getFullYear()}`}>December</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Add Task Form */}
                        <div className="card task-form-card">
                            <div className="card-header">
                                <h3 className="card-title">Add New Task</h3>
                            </div>
                            {successMessage && (
                                <div style={{
                                    padding: '10px 15px',
                                    margin: '10px 15px',
                                    backgroundColor: '#dcfce7',
                                    color: '#166534',
                                    borderRadius: '6px',
                                    border: '1px solid #86efac'
                                }}>
                                    ✓ {successMessage}
                                </div>
                            )}
                            <div className="task-form">
                                <div className="task-input-group">
                                    <label className="task-label">Task</label>
                                    <input
                                        type="text"
                                        className="task-input"
                                        value={formData.task || ''}
                                        onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                                        placeholder="Enter task description"
                                    />
                                </div>
                                <div className="task-input-group">
                                    <label className="task-label">Project</label>
                                    <select
                                        className="task-select"
                                        value={formData.project || ''}
                                        onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                                    >
                                        <option value="">Select Project</option>
                                        {projects.map(p => (
                                            <option key={p} value={p}>{p}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="task-input-group task-hours">
                                    <label className="task-label">Hours</label>
                                    <input
                                        type="number"
                                        className="task-input"
                                        min="1"
                                        max="200"
                                        value={formData.hours || ''}
                                        onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                                        placeholder="0"
                                    />
                                </div>
                                <button
                                    className="btn btn-primary btn-add-task"
                                    disabled={taskLoading}
                                    onClick={async () => {
                                        if (!formData.task || !formData.project || !formData.hours) {
                                            alert('Please fill in all fields');
                                            return;
                                        }

                                        setTaskLoading(true);
                                        setSuccessMessage('');

                                        try {
                                            // Save effort to backend
                                            const result = await api.logEffort({
                                                task: formData.task,
                                                project: formData.project,
                                                hours: parseInt(formData.hours),
                                                employeeId: user?.id,
                                                month: formData.selectedMonth || currentMonth
                                            });

                                            // Only clear form after successful save
                                            if (result) {
                                                setSuccessMessage('Task added successfully!');
                                                // Refresh efforts from backend
                                                const updatedEfforts = await api.getEffortsByEmployee(user.id);
                                                setEfforts(updatedEfforts || []);
                                                setFormData({});

                                                // Clear success message after 3 seconds
                                                setTimeout(() => setSuccessMessage(''), 3000);
                                            }
                                        } catch (error) {
                                            console.error('Failed to log effort:', error);
                                            alert('Failed to log effort. Please check if the backend is running and try again.');
                                        } finally {
                                            setTaskLoading(false);
                                        }
                                    }}
                                >
                                    {taskLoading ? 'Saving...' : '+ Add Task'}
                                </button>
                            </div>
                        </div>

                        {/* Tasks Table with Pagination */}
                        <div className="card">
                            <div className="card-header task-header">
                                <h3 className="card-title">
                                    <span className="task-icon">📋</span>
                                    My Tasks - {formData.selectedMonth || currentMonth}
                                    <span className="task-count">({efforts.filter(e => e.month === (formData.selectedMonth || currentMonth)).length})</span>
                                </h3>
                            </div>
                            <div className="table-container">
                                <table className="table task-table">
                                    <thead>
                                        <tr>
                                            <th className="th-task">Task Description</th>
                                            <th className="th-project">Project Name</th>
                                            <th className="th-hours">Hours</th>
                                            <th className="th-status">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentEfforts
                                            .filter(e => e.month === (formData.selectedMonth || currentMonth))
                                            .map(effort => (
                                                <tr key={effort.taskId} className="task-row">
                                                    <td className="td-task">{effort.task}</td>
                                                    <td className="td-project">{effort.project}</td>
                                                    <td className="td-hours"><span className="hours-badge">{effort.hours}h</span></td>
                                                    <td className="td-status">
                                                        <span className={`status-badge ${effort.status === 'Completed' ? 'status-completed' : effort.status === 'In Progress' ? 'status-progress' : 'status-pending'}`}>
                                                            {effort.status === 'Completed' && '✓ '}
                                                            {effort.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="task-pagination">
                                    <div className="pagination-info">
                                        Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, efforts.length)} of {efforts.length} tasks
                                    </div>
                                    <div className="pagination-buttons">
                                        <button
                                            className="btn btn-secondary btn-pagination"
                                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            ← Previous
                                        </button>
                                        <span className="page-indicator">{currentPage} / {totalPages}</span>
                                        <button
                                            className="btn btn-secondary btn-pagination"
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )

            default:
                return (
                    <div style={{ padding: '20px' }}>
                        <p>Page not found. Active tab: {activeTab}</p>
                        <button onClick={() => setActiveTab('dashboard')}>Go to Dashboard</button>
                    </div>
                )
        }
    }

    return (
        <div className="app">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <img src="/src/Staffx.png" alt="StaffX Logo" className="sidebar-logo-img" />
                    <div className="sidebar-subtitle">Employee Portal</div>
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
                    <div className="user-avatar">
                        {(employeeProfile?.profilePhoto || user.profilePhoto) ? (
                            <img src={employeeProfile?.profilePhoto || user.profilePhoto} alt={user.name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            user.name.charAt(0)
                        )}
                    </div>
                    <div className="user-details">
                        <div className="user-name">{user.name}</div>
                        <div className="user-role">Employee</div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {renderContent()}

                {/* Leave Modal */}
                {showModal === 'leave' && (
                    <div className="modal-overlay" onClick={() => setShowModal(null)}>
                        <div className="modal meeting-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header meeting-modal-header">
                                <div className="modal-title-wrapper">
                                    <span className="modal-icon">📅</span>
                                    <div>
                                        <h2>Apply Leave</h2>
                                        <p className="modal-subtitle">Submit your leave request</p>
                                    </div>
                                </div>
                                <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="meeting-form">
                                <div className="form-section">
                                    <h3 className="form-section-title">Leave Details</h3>
                                    <div className="form-group">
                                        <label><span className="label-icon">📋</span> Leave Type *</label>
                                        <select
                                            className="form-input"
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
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label><span className="label-icon">📆</span> Start Date *</label>
                                            <input
                                                type="date"
                                                className="form-input"
                                                value={formData.startDate || ''}
                                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label><span className="label-icon">📆</span> End Date *</label>
                                            <input
                                                type="date"
                                                className="form-input"
                                                value={formData.endDate || ''}
                                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">📝</span> Reason *</label>
                                        <textarea
                                            className="form-input"
                                            value={formData.reason || ''}
                                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                                            placeholder="Enter reason for leave"
                                            rows={3}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary btn-create-meeting">
                                        <span>📅</span> Submit Request
                                    </button>
                                </div>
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

export default EmployeeDashboard
