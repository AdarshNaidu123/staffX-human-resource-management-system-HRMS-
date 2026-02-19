// API Service - Centralized API calls to backend
// Use relative path to work with Vite proxy in development
const API_BASE_URL = '/api';

// Helper function for making API requests
const apiRequest = async (endpoint, method = 'GET', body = null) => {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        }
        return await response.text();
    } catch (error) {
        console.error(`API Error [${method} ${endpoint}]:`, error);
        // Provide more helpful error message for network errors
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            throw new Error('Unable to connect to server. Please ensure the backend is running on port 8080.');
        }
        throw error;
    }
};

// ==================== AUTH API ====================

// Login API - Authenticate with backend
export const loginAPI = async (credentials) => {
    return await apiRequest('/login/authenticate', 'POST', credentials);
};

// ==================== EMPLOYEE API ====================

// Get all employees
export const getAllEmployees = async () => {
    return await apiRequest('/employee');
};

// Get employee by ID
export const getEmployeeById = async (id) => {
    return await apiRequest(`/employee/${id}`);
};

// Create employee
export const createEmployee = async (employee) => {
    return await apiRequest('/employee', 'POST', employee);
};

// Update employee
export const updateEmployee = async (id, employee) => {
    return await apiRequest(`/employee/${id}`, 'PUT', employee);
};

// Delete employee
export const deleteEmployee = async (id) => {
    return await apiRequest(`/employee/${id}`, 'DELETE');
};

// ==================== ADMIN API ====================

// Get all admins
export const getAllAdmins = async () => {
    return await apiRequest('/admins/list');
};

// Get admin by ID
export const getAdminById = async (id) => {
    return await apiRequest(`/admins/${id}`);
};

// Create admin
export const createAdmin = async (admin) => {
    return await apiRequest('/admins/create', 'POST', admin);
};

// ==================== LEAVE API ====================

// Apply for leave
export const applyLeave = async (leave) => {
    return await apiRequest('/leaves', 'POST', leave);
};

// Get leaves by employee ID
export const getLeavesByEmployee = async (employeeId) => {
    return await apiRequest(`/leaves/employee/${employeeId}`);
};

// Get all leaves (for HR/Manager)
export const getAllLeaves = async () => {
    return await apiRequest('/leaves');
};

// Get leaves by manager (for Manager approval page)
export const getLeavesByManager = async (managerId) => {
    return await apiRequest(`/leaves/manager/${managerId}`);
};

// Update leave status
export const updateLeaveStatus = async (id, status) => {
    return await apiRequest(`/leaves/${id}`, 'PUT', { status });
};

// ==================== PAYSLIP API ====================

// Generate payslip
export const generatePayslip = async (payslip) => {
    return await apiRequest('/payslips', 'POST', payslip);
};

// Get payslips by employee ID
export const getPayslipsByEmployee = async (employeeId) => {
    return await apiRequest(`/payslips/employee/${employeeId}`);
};

// Get all payslips (for HR)
export const getAllPayslips = async () => {
    return await apiRequest('/payslips');
};

// ==================== EFFORTS API ====================

// Log effort
export const logEffort = async (effort) => {
    return await apiRequest('/efforts/insert', 'POST', effort);
};

// Get efforts by employee ID
export const getEffortsByEmployee = async (employeeId) => {
    return await apiRequest(`/efforts/employee/${employeeId}`);
};

// Get all efforts (for Manager)
export const getAllEfforts = async () => {
    return await apiRequest('/efforts');
};

// Get efforts by manager (for Manager approval page)
export const getEffortsByManager = async (managerId) => {
    return await apiRequest(`/efforts/manager/${managerId}`);
};

// Update effort status (approve/reject)
export const updateEffortStatus = async (id, status) => {
    return await apiRequest(`/efforts/${id}/status`, 'PUT', status);
};

// ==================== PROJECT UPDATE API ====================

// Submit project update
export const submitProjectUpdate = async (update) => {
    return await apiRequest('/project-updates', 'POST', update);
};

// Get project updates by employee ID
export const getProjectUpdatesByEmployee = async (employeeId) => {
    return await apiRequest(`/project-updates/employee/${employeeId}`);
};

// Get all project updates
export const getAllProjectUpdates = async () => {
    return await apiRequest('/project-updates');
};

// ==================== MEETING API ====================

// Schedule meeting
export const scheduleMeeting = async (meeting) => {
    return await apiRequest('/meetings', 'POST', meeting);
};

// Get all meetings
export const getAllMeetings = async () => {
    return await apiRequest('/meetings');
};

// Get meeting by ID
export const getMeetingById = async (id) => {
    return await apiRequest(`/meetings/${id}`);
};

// Update meeting
export const updateMeeting = async (id, meeting) => {
    return await apiRequest(`/meetings/${id}`, 'PUT', meeting);
};

// Delete meeting
export const deleteMeeting = async (id) => {
    return await apiRequest(`/meetings/${id}`, 'DELETE');
};

// ==================== ORG UNIT API ====================

// Get all org units
export const getAllOrgUnits = async () => {
    return await apiRequest('/org-units');
};

// Create org unit
export const createOrgUnit = async (orgUnit) => {
    return await apiRequest('/org-units', 'POST', orgUnit);
};

// ==================== EXPORT ALL ====================

export default {
    // Auth
    loginAPI,

    // Employee
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,

    // Admin
    getAllAdmins,
    getAdminById,
    createAdmin,

    // Leaves
    applyLeave,
    getLeavesByEmployee,
    getAllLeaves,
    getLeavesByManager,
    updateLeaveStatus,

    // Payslips
    generatePayslip,
    getPayslipsByEmployee,
    getAllPayslips,

    // Efforts
    logEffort,
    getEffortsByEmployee,
    getAllEfforts,
    getEffortsByManager,
    updateEffortStatus,

    // Project Updates
    submitProjectUpdate,
    getProjectUpdatesByEmployee,
    getAllProjectUpdates,

    // Meetings
    scheduleMeeting,
    getAllMeetings,
    getMeetingById,
    updateMeeting,
    deleteMeeting,

    // Org Units
    getAllOrgUnits,
    createOrgUnit
};
