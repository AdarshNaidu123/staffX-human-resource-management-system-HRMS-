// Manager Projects Component - Assign and manage projects
import { useState, useEffect } from 'react';
import api from '../services/api';

const ManagerProjects = ({ user, onBack }) => {
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(null);
    const [formData, setFormData] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [effortPage, setEffortPage] = useState(1);
    const [efforts, setEfforts] = useState([]);
    const itemsPerPage = 5;

    // Guard against undefined user
    if (!user) {
        return <div className="loading">Loading...</div>;
    }

    useEffect(() => {
        // Load projects from localStorage
        const storedProjects = localStorage.getItem('staffx_projects');
        if (storedProjects) {
            setProjects(JSON.parse(storedProjects));
        }

        // Load employees from localStorage
        const storedEmployees = localStorage.getItem('staffx_employees');
        if (storedEmployees) {
            setEmployees(JSON.parse(storedEmployees));
        } else {
            // Default employees
            const defaultEmployees = [
                { employeeId: 1, name: 'John Doe', email: 'john@company.com', role: 'Software Engineer', department: 'Engineering' },
                { employeeId: 2, name: 'Jane Smith', email: 'jane@company.com', role: 'Product Manager', department: 'Product' },
                { employeeId: 3, name: 'Mike Johnson', email: 'mike@company.com', role: 'Designer', department: 'Design' },
                { employeeId: 4, name: 'Sarah Wilson', email: 'sarah@company.com', role: 'QA Engineer', department: 'QA' },
                { employeeId: 5, name: 'Tom Brown', email: 'tom@company.com', role: 'DevOps Engineer', department: 'Engineering' },
            ];
            setEmployees(defaultEmployees);
            localStorage.setItem('staffx_employees', JSON.stringify(defaultEmployees));
        }

        // Load efforts from API
        const loadEfforts = async () => {
            try {
                const effortsData = await api.getAllEfforts();
                setEfforts(effortsData || []);
            } catch (error) {
                console.error('Failed to load efforts:', error);
                // Fallback to localStorage if API fails
                const storedEfforts = localStorage.getItem('staffx_efforts');
                if (storedEfforts) {
                    const allEfforts = JSON.parse(storedEfforts);
                    setEfforts(allEfforts);
                }
            }
        };
        loadEfforts();

        setLoading(false);
    }, []);

    // Pagination for projects
    const indexOfLastProject = currentPage * itemsPerPage;
    const indexOfFirstProject = indexOfLastProject - itemsPerPage;
    const currentProjects = projects.slice(indexOfFirstProject, indexOfLastProject);
    const totalProjectPages = Math.ceil(projects.length / itemsPerPage);

    // Pagination for efforts
    const indexOfLastEffort = effortPage * itemsPerPage;
    const indexOfFirstEffort = indexOfLastEffort - itemsPerPage;
    const currentEfforts = efforts.slice(indexOfFirstEffort, indexOfLastEffort);
    const totalEffortPages = Math.ceil(efforts.length / itemsPerPage);

    const handleCreateProject = (e) => {
        e.preventDefault();

        const selectedEmployees = employees.filter(emp =>
            formData.assignedTo?.includes(emp.employeeId.toString())
        );

        const newProject = {
            projectId: Date.now(),
            projectName: formData.projectName,
            description: formData.description,
            startDate: formData.startDate,
            endDate: formData.endDate,
            status: 'Not Started',
            priority: formData.priority,
            assignedBy: user.name,
            assignedTo: selectedEmployees,
            tasks: [],
            totalHours: parseInt(formData.totalHours) || 0,
            completedHours: 0,
        };

        const updatedProjects = [...projects, newProject];
        setProjects(updatedProjects);
        localStorage.setItem('staffx_projects', JSON.stringify(updatedProjects));

        setShowModal(null);
        setFormData({});
    };

    const handleDeleteProject = (projectId) => {
        if (confirm('Are you sure you want to delete this project?')) {
            const updatedProjects = projects.filter(p => p.projectId !== projectId);
            setProjects(updatedProjects);
            localStorage.setItem('staffx_projects', JSON.stringify(updatedProjects));
        }
    };

    const handleUpdateProjectStatus = (projectId, status) => {
        const updatedProjects = projects.map(p =>
            p.projectId === projectId ? { ...p, status } : p
        );
        setProjects(updatedProjects);
        localStorage.setItem('staffx_projects', JSON.stringify(updatedProjects));
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'badge-success';
            case 'In Progress': return 'badge-info';
            case 'Not Started': return 'badge-warning';
            case 'On Hold': return 'badge-danger';
            default: return 'badge-warning';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Critical': return '#dc2626';
            case 'High': return '#ea580c';
            case 'Medium': return '#ca8a04';
            case 'Low': return '#16a34a';
            default: return '#6b7280';
        }
    };

    const calculateProgress = (project) => {
        if (project.totalHours === 0) return 0;
        return Math.round((project.completedHours / project.totalHours) * 100);
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="manager-projects-container">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <button className="btn btn-secondary" onClick={onBack}>
                        ← Back
                    </button>
                    <div>
                        <h1 className="page-title">Project Management</h1>
                        <p className="page-subtitle">Assign and manage projects for your team</p>
                    </div>
                </div>
            </div>

            <div className="stats-grid" style={{ marginBottom: '20px' }}>
                <div className="stat-card">
                    <div className="stat-label">Total Projects</div>
                    <div className="stat-value">{projects.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">In Progress</div>
                    <div className="stat-value">{projects.filter(p => p.status === 'In Progress').length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Completed</div>
                    <div className="stat-value">{projects.filter(p => p.status === 'Completed').length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Team Members</div>
                    <div className="stat-value">{employees.length}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">All Projects ({projects.length})</h3>
                    <button className="btn btn-primary" onClick={() => setShowModal('project')}>
                        + Create New Project
                    </button>
                </div>

                {projects.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                        <p>No projects created yet. Create your first project!</p>
                    </div>
                ) : (
                    <>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Project Name</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Assigned To</th>
                                        <th>Timeline</th>
                                        <th>Progress</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentProjects.map(project => (
                                        <tr key={project.projectId}>
                                            <td>
                                                <div>
                                                    <strong>{project.projectName}</strong>
                                                    <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#6b7280' }}>
                                                        {project.description}
                                                    </p>
                                                </div>
                                            </td>
                                            <td>
                                                <span style={{
                                                    color: getPriorityColor(project.priority),
                                                    fontWeight: '600',
                                                    fontSize: '12px'
                                                }}>
                                                    {project.priority}
                                                </span>
                                            </td>
                                            <td>
                                                <select
                                                    value={project.status}
                                                    onChange={(e) => handleUpdateProjectStatus(project.projectId, e.target.value)}
                                                    style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ddd' }}
                                                >
                                                    <option value="Not Started">Not Started</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="On Hold">On Hold</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '12px' }}>
                                                    {project.assignedTo?.map((emp, idx) => (
                                                        <span key={idx} style={{ display: 'block' }}>{emp.name}</span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '13px' }}>
                                                    <div>{project.startDate}</div>
                                                    <div>to {project.endDate}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ width: '100px' }}>
                                                    <div style={{
                                                        height: '8px',
                                                        background: '#e5e7eb',
                                                        borderRadius: '4px',
                                                        overflow: 'hidden',
                                                        marginBottom: '5px'
                                                    }}>
                                                        <div style={{
                                                            height: '100%',
                                                            width: `${calculateProgress(project)}%`,
                                                            background: calculateProgress(project) === 100 ? '#22c55e' : '#3b82f6',
                                                            borderRadius: '4px'
                                                        }} />
                                                    </div>
                                                    <div style={{ fontSize: '11px', color: '#6b7280' }}>
                                                        {calculateProgress(project)}%
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <button
                                                    className="action-btn action-btn-delete"
                                                    onClick={() => handleDeleteProject(project.projectId)}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination for Projects */}
                        {totalProjectPages > 1 && (
                            <div className="pagination" style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '20px',
                                borderTop: '1px solid #e5e7eb'
                            }}>
                                <div>
                                    Showing {indexOfFirstProject + 1} to {Math.min(indexOfLastProject, projects.length)} of {projects.length} projects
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
                                        onClick={() => setCurrentPage(prev => Math.min(totalProjectPages, prev + 1))}
                                        disabled={currentPage === totalProjectPages}
                                    >
                                        Next Page
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Create Project Modal */}
            {showModal === 'project' && (
                <div className="modal-overlay" onClick={() => setShowModal(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                        <div className="modal-header">
                            <h2>Create New Project</h2>
                            <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleCreateProject}>
                            <div className="form-group">
                                <label>Project Name</label>
                                <input
                                    type="text"
                                    value={formData.projectName || ''}
                                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                                    placeholder="Enter project name"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={formData.description || ''}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Enter project description"
                                    rows={3}
                                    required
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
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
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div className="form-group">
                                    <label>Priority</label>
                                    <select
                                        value={formData.priority || ''}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Priority</option>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Estimated Hours</label>
                                    <input
                                        type="number"
                                        value={formData.totalHours || ''}
                                        onChange={(e) => setFormData({ ...formData, totalHours: e.target.value })}
                                        placeholder="Total estimated hours"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Assign To</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '5px' }}>
                                    {employees.map(emp => (
                                        <label key={emp.employeeId} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px',
                                            padding: '8px 12px',
                                            background: formData.assignedTo?.includes(emp.employeeId.toString()) ? '#dbeafe' : '#f3f4f6',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            border: formData.assignedTo?.includes(emp.employeeId.toString()) ? '1px solid #3b82f6' : '1px solid #ddd'
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={formData.assignedTo?.includes(emp.employeeId.toString()) || false}
                                                onChange={(e) => {
                                                    const current = formData.assignedTo || [];
                                                    if (e.target.checked) {
                                                        setFormData({ ...formData, assignedTo: [...current, emp.employeeId.toString()] });
                                                    } else {
                                                        setFormData({ ...formData, assignedTo: current.filter(id => id !== emp.employeeId.toString()) });
                                                    }
                                                }}
                                            />
                                            {emp.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
                                Create Project
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Employee Effort Tracking Section */}
            <div className="card" style={{ marginTop: '20px' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 className="card-title">Employee Effort Tracking</h3>
                    <button
                        className="btn btn-secondary"
                        onClick={async () => {
                            try {
                                const effortsData = await api.getAllEfforts();
                                setEfforts(effortsData || []);
                            } catch (error) {
                                console.error('Failed to refresh efforts:', error);
                            }
                        }}
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                    >
                        🔄 Refresh
                    </button>
                </div>

                {efforts.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                        <p>No effort logs recorded yet.</p>
                    </div>
                ) : (
                    <>
                        {/* Efforts Table - Rows and Columns Format */}
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Date</th>
                                        <th>Hours Worked</th>
                                        <th>Task Description</th>
                                        <th>Project</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentEfforts.map(effort => (
                                        <tr key={effort.effortId}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{
                                                        width: '32px',
                                                        height: '32px',
                                                        borderRadius: '50%',
                                                        background: '#3b82f6',
                                                        color: 'white',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '12px',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {effort.employee?.name?.charAt(0) || 'E'}
                                                    </div>
                                                    <span>{effort.employee?.name || 'Unknown'}</span>
                                                </div>
                                            </td>
                                            <td>{effort.workDate}</td>
                                            <td>
                                                <span style={{
                                                    fontWeight: '600',
                                                    color: effort.hoursWorked >= 8 ? '#22c55e' : effort.hoursWorked >= 6 ? '#f59e0b' : '#dc2626'
                                                }}>
                                                    {effort.hoursWorked}h
                                                </span>
                                            </td>
                                            <td>{effort.taskDescription}</td>
                                            <td>{effort.project || 'General'}</td>
                                            <td>
                                                <span className={`badge ${effort.status === 'Approved' ? 'badge-success' : effort.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                                                    {effort.status === 'PENDING' ? 'Pending' : effort.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination with Previous and Next Buttons */}
                        {totalEffortPages > 1 && (
                            <div className="pagination" style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '20px',
                                borderTop: '1px solid #e5e7eb'
                            }}>
                                <div>
                                    Showing {indexOfFirstEffort + 1} to {Math.min(indexOfLastEffort, efforts.length)} of {efforts.length} effort logs
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setEffortPage(prev => Math.max(1, prev - 1))}
                                        disabled={effortPage === 1}
                                    >
                                        ← Previous Page
                                    </button>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => setEffortPage(prev => Math.min(totalEffortPages, prev + 1))}
                                        disabled={effortPage === totalEffortPages}
                                    >
                                        Next Page →
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ManagerProjects;
