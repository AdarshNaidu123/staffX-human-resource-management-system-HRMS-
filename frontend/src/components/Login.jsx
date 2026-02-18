// Login Component with Role Selection
import { useState, useEffect } from 'react'
import { loginAPI } from '../services/api';

// Default HR and Manager credentials
const DEFAULT_HR_USERS = [
    { id: 'HR001', email: 'admin@staffx.com', password: 'hradmin123', name: 'HR Admin' },
    { id: 'HR002', email: 'hr@staffx.com', password: 'hr123', name: 'HR Manager' },
    { id: 'HR003', email: 'admin', password: 'admin', name: 'Admin HR' }
]

const DEFAULT_MANAGER_USERS = [
    { id: 'MGR001', email: 'manager@staffx.com', password: 'mgr123', name: 'Project Manager' },
    { id: 'MGR002', email: 'manager', password: 'manager', name: 'Manager' },
    { id: 'MGR003', email: 'sarah@staffx.com', password: 'sarah123', name: 'Sarah Manager' }
]

// Legacy demo employees (fallback)
const LEGACY_EMPLOYEES = [
    { id: 'EMP001', loginId: 'john', loginPassword: 'john123', name: 'John Doe' },
    { id: 'EMP002', loginId: 'jane', loginPassword: 'jane123', name: 'Jane Doe' },
    { id: 'EMP003', loginId: 'mike', loginPassword: 'mike123', name: 'Mike Smith' }
]

const Login = ({ onLogin }) => {
    const [selectedRole, setSelectedRole] = useState(null)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [logoPreview, setLogoPreview] = useState(null)

    // Load logo from localStorage
    useEffect(() => {
        const storedLogo = localStorage.getItem('staffx_logo')
        if (storedLogo) {
            setLogoPreview(storedLogo)
        }
    }, [])

    // Get employees from localStorage (HR-created)
    const getStoredEmployees = () => {
        const stored = localStorage.getItem('staffx_employees')
        return stored ? JSON.parse(stored) : LEGACY_EMPLOYEES
    }

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')

        // Try API login first
        try {
            const loginData = {
                email: email,
                password: password,
                role: selectedRole
            }
            const response = await loginAPI(loginData)

            // If successful, use the response
            if (response && (response.id || response.loginId || response.loginIdString)) {
                onLogin({
                    role: selectedRole,
                    email: response.email || email,
                    name: response.name || response.email || response.username,
                    id: response.id || response.loginId,
                    profilePhoto: response.profilePhoto || null
                })
                return
            }
        } catch (apiError) {
            console.log('API login failed, trying demo credentials:', apiError.message)
            // Fall through to demo credentials
        }

        // HR Login - Demo credentials
        if (selectedRole === 'hr') {
            const user = DEFAULT_HR_USERS.find(u =>
                (u.email.toLowerCase() === email.toLowerCase() || u.email === email) &&
                u.password === password
            )
            if (user) {
                onLogin({ role: 'hr', email: user.email, name: user.name, id: user.id })
                return
            }
        }

        // Manager Login
        if (selectedRole === 'manager') {
            const user = DEFAULT_MANAGER_USERS.find(u =>
                (u.email.toLowerCase() === email.toLowerCase() || u.email === email) &&
                u.password === password
            )
            if (user) {
                onLogin({ role: 'manager', email: user.email, name: user.name, id: user.id })
                return
            }
        }

        // Employee Login - Check HR-created credentials
        if (selectedRole === 'employee') {
            const employees = getStoredEmployees()

            // Check HR-created credentials
            const user = employees.find(u =>
                (u.loginId && u.loginId.toLowerCase() === email.toLowerCase()) &&
                u.loginPassword === password
            )

            if (user) {
                onLogin({
                    role: 'employee',
                    email: (user.loginId || user.email) + '@staffx.com',
                    name: user.name,
                    id: user.employeeId || user.id
                })
                return
            }
        }

        setError('Invalid credentials. Please check your ID and password.')
    }

    const roleLogos = {
        employee: (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
            </svg>
        ),
        hr: (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
        manager: (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                <line x1="18" y1="8" x2="23" y2="8" />
            </svg>
        )
    }

    const roleDescriptions = {
        employee: 'Apply for leave, view payslips, and track your efforts',
        hr: 'Manage employees, approve leaves, and handle HR tasks',
        manager: 'Review employee efforts and approve leave requests'
    }

    if (!selectedRole) {
        return (
            <div className="login-container">
                <div className="login-box">
                    <div className="login-header">
                        <div className="logo-container">
                            {logoPreview ? (
                                <img src={logoPreview} alt="StaffX Logo" className="login-logo" style={{ maxWidth: '150px', maxHeight: '80px', objectFit: 'contain' }} />
                            ) : (
                                <>
                                    <img src="/staffx-logo.png" alt="StaffX Logo" className="login-logo" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
                                    <div className="login-logo-fallback" style={{ display: 'none' }}>S</div>
                                </>
                            )}
                        </div>
                        <h1>StaffX</h1>
                        <p>Staff Management System</p>
                    </div>
                    <div className="role-selection">
                        <h2>Select Your Role</h2>
                        <div className="role-cards">
                            <div className="role-card" onClick={() => setSelectedRole('employee')}>
                                <div className="role-icon employee-icon">
                                    {roleLogos.employee}
                                </div>
                                <h3>Employee</h3>
                                <p>{roleDescriptions.employee}</p>
                            </div>
                            <div className="role-card" onClick={() => setSelectedRole('hr')}>
                                <div className="role-icon hr-icon">
                                    {roleLogos.hr}
                                </div>
                                <h3>HR</h3>
                                <p>{roleDescriptions.hr}</p>
                            </div>
                            <div className="role-card" onClick={() => setSelectedRole('manager')}>
                                <div className="role-icon manager-icon">
                                    {roleLogos.manager}
                                </div>
                                <h3>Manager</h3>
                                <p>{roleDescriptions.manager}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="login-container">
            <div className="login-box">
                <button className="back-btn" onClick={() => { setSelectedRole(null); setError('') }}>
                    ← Back to Role Selection
                </button>
                <div className="login-header">
                    <div className={`login-role-icon ${selectedRole}`}>
                        {roleLogos[selectedRole]}
                    </div>
                    <h1>{selectedRole === 'hr' ? 'HR Login' : selectedRole === 'manager' ? 'Manager Login' : 'Employee Login'}</h1>
                    <p>Enter your credentials to continue</p>
                </div>
                <form onSubmit={handleLogin} className="login-form">
                    {error && <div className="error-message">{error}</div>}
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={`Enter your ${selectedRole} email`}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />
                    </div>
                    <button type="submit" className={`login-btn ${selectedRole}`}>
                        Login as {selectedRole === 'hr' ? 'HR' : selectedRole === 'manager' ? 'Manager' : 'Employee'}
                    </button>
                </form>
                <div className="demo-credentials">
                    <p><strong>Demo Credentials:</strong></p>
                    {selectedRole === 'hr' && <>
                        <p>Email: admin | hr@staffx.com</p>
                        <p>Password: admin | hradmin123</p>
                    </>}
                    {selectedRole === 'manager' && <>
                        <p>Email: manager | manager@staffx.com</p>
                        <p>Password: manager | mgr123</p>
                    </>}
                    {selectedRole === 'employee' && <>
                        <p>Email: john | employee | test</p>
                        <p>Password: john123 | employee | test</p>
                    </>}
                </div>
            </div>
        </div>
    )
}

export default Login
