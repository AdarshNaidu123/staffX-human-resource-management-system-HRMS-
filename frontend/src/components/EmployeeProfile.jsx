// Employee Profile Component - View and Edit Profile
import React, { useState, useEffect } from 'react';
import api from '../services/api';

const EmployeeProfile = ({ user, onBack, showEditButton, onEdit, showPasswordChange, onPasswordChange }) => {
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch employee data from API
    useEffect(() => {
        const fetchEmployeeData = async () => {
            try {
                setLoading(true);
                // Get employee ID from user object or localStorage
                const userData = user || JSON.parse(localStorage.getItem('staffx_user') || '{}');
                const employeeId = userData.employeeId || userData.id;

                if (employeeId) {
                    const response = await api.getEmployeeById(employeeId);
                    setEmployee(response);
                } else {
                    // Fallback to user data if no employeeId
                    setEmployee(userData);
                }
            } catch (err) {
                console.error('Error fetching employee:', err);
                // Fallback to user prop on error
                setEmployee(user);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchEmployeeData();
        }
    }, [user]);

    // Guard against undefined user
    if (!user && !employee) {
        return React.createElement('div', { className: 'loading' }, 'Loading...');
    }

    if (loading) {
        return React.createElement('div', { className: 'loading' }, 'Loading profile...');
    }

    // Use employee data from API or fallback to user
    const emp = employee || {};

    // Create profile object with proper fallbacks
    const profile = {
        name: emp.name || user?.name || 'Employee',
        email: emp.email || user?.email || 'email@company.com',
        employeeId: emp.employeeId || emp.id || user?.id || 'EMP001',
        role: emp.role || user?.role || 'employee',
        department: emp.department || user?.department || 'General',
        phone: emp.phone || user?.phone || 'Not Provided',
        dateOfJoining: emp.dateOfJoining || user?.dateOfJoining || new Date().toISOString().split('T')[0],
        employmentStatus: emp.employmentStatus || user?.employmentStatus || 'Active',
        address: emp.address || user?.address || 'Not Provided',
        emergencyContact: emp.emergencyContact || user?.emergencyContact || 'Not Provided',
        dateOfBirth: emp.dateOfBirth || user?.dateOfBirth || 'Not Provided',
        designation: emp.designation || user?.designation || 'Not Provided',
        profilePhoto: emp.profilePhoto || user?.profilePhoto || null,
    };

    const getRoleDisplay = (role) => {
        switch (role) {
            case 'hr': return 'HR';
            case 'manager': return 'Manager';
            case 'employee': return 'Employee';
            default: return role?.charAt(0).toUpperCase() + role?.slice(1) || 'Employee';
        }
    };

    // Handle profile photo upload
    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64Image = reader.result;
                try {
                    // Update employee with new photo via API
                    await api.updateEmployee(profile.employeeId, { ...emp, profilePhoto: base64Image });
                    setEmployee({ ...emp, profilePhoto: base64Image });
                    alert('Profile photo updated successfully!');
                } catch (error) {
                    console.error('Error updating photo:', error);
                    alert('Failed to update profile photo.');
                }
            };
            reader.readAsDataURL(file);
        }
    };

    return React.createElement('div', { className: 'profile-container' },
        // Header
        React.createElement('div', { className: 'page-header' },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '20px', width: '100%', justifyContent: 'space-between' } },
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '20px' } },
                    onBack && React.createElement('button', { className: 'btn btn-secondary', onClick: onBack }, '← Back'),
                    React.createElement('div', null,
                        React.createElement('h1', { className: 'page-title' }, 'My Profile'),
                        React.createElement('p', { className: 'page-subtitle' }, 'View your employee details')
                    )
                ),
                React.createElement('div', { style: { display: 'flex', gap: '10px' } },
                    showPasswordChange && onPasswordChange && React.createElement('button', { className: 'btn btn-secondary', onClick: onPasswordChange }, '🔐 Change Password'),
                    showEditButton && onBack && React.createElement('button', { className: 'btn btn-primary', onClick: onEdit }, '✏️ Edit Profile')
                )
            )
        ),
        // Profile Card
        React.createElement('div', { className: 'card' },
            // Profile Header
            React.createElement('div', { className: 'profile-header' },
                React.createElement('div', { className: 'profile-avatar', style: { position: 'relative' } },
                    profile.profilePhoto
                        ? React.createElement('img', {
                            src: profile.profilePhoto,
                            alt: profile.name,
                            style: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }
                        })
                        : React.createElement('span', null, (profile.name.charAt(0) || 'E').toUpperCase()),
                    // Photo upload button
                    showEditButton && React.createElement('label', {
                        htmlFor: 'photo-upload',
                        style: {
                            position: 'absolute',
                            bottom: '0',
                            right: '0',
                            backgroundColor: '#4F46E5',
                            color: 'white',
                            borderRadius: '50%',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }
                    }, '📷'),
                    React.createElement('input', {
                        id: 'photo-upload',
                        type: 'file',
                        accept: 'image/*',
                        onChange: handlePhotoUpload,
                        style: { display: 'none' }
                    })
                ),
                React.createElement('div', { className: 'profile-name' },
                    React.createElement('h2', null, profile.name),
                    React.createElement('p', { className: 'profile-role' }, getRoleDisplay(profile.role)),
                    React.createElement('span', {
                        className: `badge ${profile.employmentStatus === 'Active' ? 'badge-success' : 'badge-warning'}`
                    }, profile.employmentStatus)
                )
            ),
            // Profile Details
            React.createElement('div', { className: 'profile-details' },
                // Personal Information
                React.createElement('div', { className: 'profile-section' },
                    React.createElement('h3', null, 'Personal Information'),
                    React.createElement('div', { className: 'profile-grid' },
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Employee ID'),
                            React.createElement('span', null, profile.employeeId)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Full Name'),
                            React.createElement('span', null, profile.name)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Email'),
                            React.createElement('span', null, profile.email)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Phone'),
                            React.createElement('span', null, profile.phone)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Date of Birth'),
                            React.createElement('span', null, profile.dateOfBirth)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Address'),
                            React.createElement('span', null, profile.address)
                        )
                    )
                ),
                // Employment Information
                React.createElement('div', { className: 'profile-section' },
                    React.createElement('h3', null, 'Employment Information'),
                    React.createElement('div', { className: 'profile-grid' },
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Department'),
                            React.createElement('span', null, profile.department)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Designation'),
                            React.createElement('span', null, profile.designation)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Role/Position'),
                            React.createElement('span', null, getRoleDisplay(profile.role))
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Date of Joining'),
                            React.createElement('span', null, profile.dateOfJoining)
                        ),
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Employment Status'),
                            React.createElement('span', null, profile.employmentStatus)
                        )
                    )
                ),
                // Emergency Contact
                React.createElement('div', { className: 'profile-section' },
                    React.createElement('h3', null, 'Emergency Contact'),
                    React.createElement('div', { className: 'profile-grid' },
                        React.createElement('div', { className: 'profile-field' },
                            React.createElement('label', null, 'Emergency Contact'),
                            React.createElement('span', null, profile.emergencyContact)
                        )
                    )
                )
            )
        )
    );
};

export default EmployeeProfile;
