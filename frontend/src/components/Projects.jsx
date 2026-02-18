// Projects Component - View assigned projects for employees
import React, { useState, useEffect } from 'react';

const Projects = ({ user, onBack }) => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // Guard against undefined user
    if (!user) {
        return React.createElement('div', { className: 'loading' }, 'Loading...');
    }

    useEffect(() => {
        // Create demo projects
        const demoProjects = [
            {
                projectId: 1,
                projectName: 'Website Redesign',
                description: 'Complete redesign of company website with modern UI/UX',
                startDate: '2024-01-15',
                endDate: '2024-04-15',
                status: 'In Progress',
                priority: 'High',
                assignedBy: 'Project Manager',
                totalHours: 120,
                completedHours: 35,
            },
            {
                projectId: 2,
                projectName: 'Mobile App Development',
                description: 'Build iOS and Android mobile application',
                startDate: '2024-02-01',
                endDate: '2024-06-30',
                status: 'In Progress',
                priority: 'High',
                assignedBy: 'Project Manager',
                totalHours: 200,
                completedHours: 33,
            },
            {
                projectId: 3,
                projectName: 'API Integration',
                description: 'Integrate third-party APIs for payment and analytics',
                startDate: '2024-03-01',
                endDate: '2024-05-30',
                status: 'Not Started',
                priority: 'Medium',
                assignedBy: 'Project Manager',
                totalHours: 80,
                completedHours: 0,
            },
            {
                projectId: 4,
                projectName: 'Database Migration',
                description: 'Migrate legacy database to new system',
                startDate: '2024-01-01',
                endDate: '2024-03-31',
                status: 'Completed',
                priority: 'High',
                assignedBy: 'Project Manager',
                totalHours: 60,
                completedHours: 23,
            },
            {
                projectId: 5,
                projectName: 'Security Audit',
                description: 'Comprehensive security review of the system',
                startDate: '2024-04-01',
                endDate: '2024-05-15',
                status: 'Not Started',
                priority: 'Critical',
                assignedBy: 'Project Manager',
                totalHours: 100,
                completedHours: 0,
            },
        ];

        setProjects(demoProjects);
        setLoading(false);
    }, []);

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
        return React.createElement('div', { className: 'loading' }, 'Loading projects...');
    }

    return React.createElement('div', { className: 'projects-container' },
        // Header
        React.createElement('div', { className: 'page-header' },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '20px' } },
                onBack && React.createElement('button', { className: 'btn btn-secondary', onClick: onBack }, '← Back'),
                React.createElement('div', null,
                    React.createElement('h1', { className: 'page-title' }, 'My Projects'),
                    React.createElement('p', { className: 'page-subtitle' }, 'View all projects assigned to you')
                )
            )
        ),
        // Stats
        React.createElement('div', { className: 'stats-grid', style: { marginBottom: '20px' } },
            React.createElement('div', { className: 'stat-card' },
                React.createElement('div', { className: 'stat-label' }, 'Total Projects'),
                React.createElement('div', { className: 'stat-value' }, projects.length)
            ),
            React.createElement('div', { className: 'stat-card' },
                React.createElement('div', { className: 'stat-label' }, 'In Progress'),
                React.createElement('div', { className: 'stat-value' }, projects.filter(p => p.status === 'In Progress').length)
            ),
            React.createElement('div', { className: 'stat-card' },
                React.createElement('div', { className: 'stat-label' }, 'Completed'),
                React.createElement('div', { className: 'stat-value' }, projects.filter(p => p.status === 'Completed').length)
            ),
            React.createElement('div', { className: 'stat-card' },
                React.createElement('div', { className: 'stat-label' }, 'Total Hours'),
                React.createElement('div', { className: 'stat-value' }, projects.reduce((acc, p) => acc + p.totalHours, 0))
            )
        ),
        // Projects Card
        React.createElement('div', { className: 'card' },
            React.createElement('div', { className: 'card-header' },
                React.createElement('h3', { className: 'card-title' }, `Assigned Projects (${projects.length})`)
            ),
            // Table
            React.createElement('div', { className: 'table-container' },
                React.createElement('table', { className: 'table' },
                    React.createElement('thead', null,
                        React.createElement('tr', null,
                            React.createElement('th', null, 'Project Name'),
                            React.createElement('th', null, 'Priority'),
                            React.createElement('th', null, 'Status'),
                            React.createElement('th', null, 'Timeline'),
                            React.createElement('th', null, 'Progress'),
                            React.createElement('th', null, 'Actions')
                        )
                    ),
                    React.createElement('tbody', null,
                        projects.map(project =>
                            React.createElement('tr', { key: project.projectId },
                                React.createElement('td', null,
                                    React.createElement('div', null,
                                        React.createElement('strong', null, project.projectName),
                                        React.createElement('p', { style: { margin: '5px 0 0', fontSize: '12px', color: '#6b7280' } },
                                            project.description
                                        )
                                    )
                                ),
                                React.createElement('td', null,
                                    React.createElement('span', {
                                        style: {
                                            color: getPriorityColor(project.priority),
                                            fontWeight: '600',
                                            fontSize: '12px'
                                        }
                                    }, project.priority)
                                ),
                                React.createElement('td', null,
                                    React.createElement('span', { className: `badge ${getStatusColor(project.status)}` },
                                        project.status
                                    )
                                ),
                                React.createElement('td', null,
                                    React.createElement('div', { style: { fontSize: '13px' } },
                                        React.createElement('div', null, `${project.startDate} to ${project.endDate}`)
                                    )
                                ),
                                React.createElement('td', null,
                                    React.createElement('div', { style: { width: '100px' } },
                                        React.createElement('div', {
                                            style: {
                                                height: '8px',
                                                background: '#e5e7eb',
                                                borderRadius: '4px',
                                                overflow: 'hidden',
                                                marginBottom: '5px'
                                            }
                                        },
                                            React.createElement('div', {
                                                style: {
                                                    height: '100%',
                                                    width: `${calculateProgress(project)}%`,
                                                    background: calculateProgress(project) === 100 ? '#22c55e' : '#3b82f6',
                                                    borderRadius: '4px'
                                                }
                                            })
                                        ),
                                        React.createElement('div', { style: { fontSize: '11px', color: '#6b7280' } },
                                            `${project.completedHours}/${project.totalHours} hours (${calculateProgress(project)}%)`
                                        )
                                    )
                                ),
                                React.createElement('td', null,
                                    React.createElement('button', { className: 'action-btn action-btn-view' }, 'View Details')
                                )
                            )
                        )
                    )
                )
            )
        )
    );
};

export default Projects;
