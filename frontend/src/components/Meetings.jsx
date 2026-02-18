// Meetings Component - Internal Meetings with Jitsi Meet Integration
import { useState, useEffect } from 'react';
import { createJitsiMeeting } from '../services/jitsiMeet';
import api from '../services/api';

const Meetings = ({ activeTab, setActiveTab, meetings, setMeetings, showModal, setShowModal, formData, setFormData, user }) => {
    const [showModal2, setShowModal2] = useState(showModal);

    // Create internal meeting with Jitsi Meet (free, no OAuth needed)
    const handleCreateMeeting = async (e) => {
        e.preventDefault();

        // Parse and validate attendees
        const rawAttendees = formData.attendees ? formData.attendees.split(',').map(a => a.trim()) : [];
        const emailAttendees = rawAttendees.filter(a => {
            // Simple email validation
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a);
        });

        // Create meeting with Jitsi Meet (free video conferencing)
        const meetingDetails = {
            meetingTitle: formData.meetingTitle,
            meetingDate: formData.meetingDate,
            startTime: formData.startTime,
            endTime: formData.endTime,
            attendees: emailAttendees
        };

        // Generate Jitsi meeting link
        const meeting = createJitsiMeeting({
            title: formData.meetingTitle,
            date: formData.meetingDate,
            startTime: formData.startTime,
            endTime: formData.endTime,
            attendees: meetingDetails.attendees
        });

        // Add created by info
        meeting.createdBy = user?.name || 'User';
        meeting.userRole = user?.role || 'employee';

        // Store attendees in meeting
        meeting.attendees = meetingDetails.attendees;

        // Save to backend database
        try {
            const savedMeeting = await api.scheduleMeeting({
                meetingTitle: meetingDetails.meetingTitle,
                meetingDate: meetingDetails.meetingDate,
                startTime: meetingDetails.startTime,
                endTime: meetingDetails.endTime,
                meetingLink: meeting.meetLink
            });

            // Use the saved meeting from backend with correct ID
            meeting.meetingId = savedMeeting.meetingId || meeting.meetingId;

            // Fetch all meetings from backend to refresh list
            const backendMeetings = await api.getAllMeetings();
            setMeetings(backendMeetings);
        } catch (error) {
            console.error('Failed to save meeting to database:', error);
            // Still add to local state even if backend fails
            setMeetings([...meetings, meeting]);
        }

        setShowModal(null);
        setFormData({});

        // Create invitation message with all details
        const inviteMessage = `MEETING INVITATION\n\nTitle: ${meetingDetails.title}\nDate: ${meetingDetails.date}\nTime: ${meetingDetails.startTime} - ${meetingDetails.endTime}\nDescription: ${meetingDetails.description || 'N/A'}\n\nMEETING LINK: ${meeting.meetLink}\n\nJoin the meeting using the link above!`;

        // Show success message with meeting link and copy option
        const attendees = meetingDetails.attendees;
        if (attendees && attendees.length > 0) {
            // Copy invitation to clipboard
            navigator.clipboard.writeText(inviteMessage);

            alert(`Meeting scheduled successfully!\n\nMeeting Link: ${meeting.meetLink}\n\nAttendees (${attendees.length} with valid emails): ${attendees.join(', ')}\n\n✓ Invitation with meeting link copied to clipboard!\nYou can also click "Send Email" to open your email client.`);
        } else {
            alert(`Meeting scheduled successfully!\n\nMeeting Link: ${meeting.meetLink}\n\nShare this link with attendees!`);
        }
    };

    // Delete internal meeting
    const handleDeleteMeeting = (meetingId) => {
        if (confirm('Are you sure you want to delete this meeting?')) {
            setMeetings(meetings.filter(mt => mt.meetingId !== meetingId));
        }
    };

    // Send email invitations to attendees
    const sendEmailInvitations = (meeting) => {
        const attendees = meeting.attendees;
        if (!attendees || attendees.length === 0) {
            alert('No attendees to send invitations to!');
            return;
        }

        // Create email body
        const emailBody = `MEETING INVITATION

Title: ${meeting.meetingTitle}
Date: ${meeting.meetingDate}
Time: ${meeting.startTime} - ${meeting.endTime}
${meeting.description ? `Description: ${meeting.description}\n` : ''}

MEETING LINK: ${meeting.meetingLink || meeting.meetLink}

Join the meeting using the link above!`;

        // For each attendee with email, create a mailto link
        const emailAttendees = attendees.filter(a => a.includes('@'));

        if (emailAttendees.length === 0) {
            alert('No valid email addresses found in attendees. Please add email addresses.');
            return;
        }

        // Create mailto link for first email (browsers limit this)
        const subject = encodeURIComponent(`Meeting Invitation: ${meeting.meetingTitle}`);
        const body = encodeURIComponent(emailBody);

        // Open email client with all recipients
        const recipients = emailAttendees.join(',');
        window.location.href = `mailto:${recipients}?subject=${subject}&body=${body}`;

        alert(`Email invitation prepared for ${emailAttendees.length} attendee(s)!\n\nYour email client should open with the invitation. If it doesn't, you can also copy the meeting link and send manually.`);
    };

    // Copy meeting invite to clipboard
    const copyMeetingInvite = (meeting) => {
        const inviteMessage = `MEETING INVITATION\n\nTitle: ${meeting.meetingTitle}\nDate: ${meeting.meetingDate}\nTime: ${meeting.startTime} - ${meeting.endTime}\n${meeting.description ? `Description: ${meeting.description}\n` : ''}\n\nMEETING LINK: ${meeting.meetingLink || meeting.meetLink}\n\nJoin the meeting using the link above!`;

        navigator.clipboard.writeText(inviteMessage);
        alert('Meeting invitation copied to clipboard! You can now send it to attendees via email or messaging.');
    };

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">Meetings & Calendar</h1>
                <p className="page-subtitle">Schedule meetings and manage your calendar</p>
            </div>

            {/* Internal Meetings View */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">All Meetings ({meetings.length})</h3>
                    <button className="btn btn-primary" onClick={() => setShowModal('meeting')}>
                        + Schedule Meeting
                    </button>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Meeting Link</th>
                                <th>Attendees</th>
                                <th>Created By</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {meetings.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                                        No meetings scheduled yet
                                    </td>
                                </tr>
                            ) : (
                                meetings.map(m => (
                                    <tr key={m.meetingId}>
                                        <td>{m.meetingTitle}</td>
                                        <td>{m.meetingDate}</td>
                                        <td>{m.startTime} - {m.endTime}</td>
                                        <td>
                                            <a
                                                href={m.meetingLink || m.meetLink}
                                                target="_blank"
                                                rel="noreferrer"
                                                style={{ color: '#2563eb', fontWeight: '500' }}
                                            >
                                                🔗 Join Meeting
                                            </a>
                                        </td>
                                        <td>
                                            {m.attendees && m.attendees.length > 0 ? (
                                                <span style={{ fontSize: '12px' }}>
                                                    👥 {m.attendees.length} attendee(s)
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: '12px', color: '#9ca3af' }}>No attendees</span>
                                            )}
                                        </td>
                                        <td>
                                            <span style={{ fontSize: '12px' }}>
                                                {m.createdBy || 'Unknown'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                                <button
                                                    className="btn btn-secondary"
                                                    style={{ padding: '5px 10px', fontSize: '12px' }}
                                                    onClick={() => sendEmailInvitations(m)}
                                                    title="Send email invitation"
                                                >
                                                    📧 Send Email
                                                </button>
                                                <button
                                                    className="btn btn-secondary"
                                                    style={{ padding: '5px 10px', fontSize: '12px' }}
                                                    onClick={() => copyMeetingInvite(m)}
                                                    title="Copy meeting invite"
                                                >
                                                    📋 Copy Link
                                                </button>
                                                <button
                                                    className="action-btn action-btn-delete"
                                                    onClick={() => handleDeleteMeeting(m.meetingId)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Internal Meeting Modal */}
            {showModal === 'meeting' && (
                <div className="modal-overlay" onClick={() => setShowModal(null)}>
                    <div className="modal meeting-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header meeting-modal-header">
                            <div className="modal-title-wrapper">
                                <span className="modal-icon">📹</span>
                                <div>
                                    <h2>Schedule Meeting</h2>
                                    <p className="modal-subtitle">Create a new video conference</p>
                                </div>
                            </div>
                            <button className="modal-close" onClick={() => setShowModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleCreateMeeting} className="meeting-form">
                            <div className="form-section">
                                <h3 className="form-section-title">Meeting Details</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">📌</span> Meeting Title *</label>
                                    <input
                                        type="text"
                                        value={formData.meetingTitle || ''}
                                        onChange={(e) => setFormData({ ...formData, meetingTitle: e.target.value })}
                                        placeholder="e.g., Team Standup, Project Review"
                                        className="form-input"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label><span className="label-icon">📝</span> Description (Optional)</label>
                                    <textarea
                                        value={formData.description || ''}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Meeting agenda or notes"
                                        className="form-input"
                                        rows={3}
                                    />
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Schedule</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">📅</span> Date *</label>
                                    <input
                                        type="date"
                                        value={formData.meetingDate || ''}
                                        onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                                        className="form-input"
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label><span className="label-icon">⏰</span> Start Time *</label>
                                        <input
                                            type="time"
                                            value={formData.startTime || ''}
                                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                            className="form-input"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label><span className="label-icon">⏰</span> End Time *</label>
                                        <input
                                            type="time"
                                            value={formData.endTime || ''}
                                            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                            className="form-input"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="form-section-title">Participants</h3>
                                <div className="form-group">
                                    <label><span className="label-icon">👥</span> Attendees (Optional)</label>
                                    <input
                                        type="text"
                                        value={formData.attendees || ''}
                                        onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                                        placeholder="Enter email addresses separated by commas"
                                        className="form-input"
                                    />
                                    <small style={{ color: '#6b7280', fontSize: '12px' }}>
                                        Enter email addresses of participants
                                    </small>
                                </div>
                            </div>

                            <div className="meeting-info-box">
                                <div className="info-icon">🎥</div>
                                <div className="info-content">
                                    <strong>Free Video Meeting</strong>
                                    <p>A free Jitsi Meet link will be automatically generated. After creating, you can send invites to attendees!</p>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary btn-create-meeting">
                                    <span>📹</span> Create Meeting
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Meetings;
