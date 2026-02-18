// Jitsi Meet Service - Free Video Conferencing
// No OAuth or API keys required!

const JITSI_DOMAIN = 'meet.jit.si';

// Generate a unique meeting ID
const generateMeetingId = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 12; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// Create a new Jitsi meeting
export const createJitsiMeeting = (meetingDetails) => {
    const meetingId = generateMeetingId();
    const meetingTitle = encodeURIComponent(meetingDetails.title || 'StaffX Meeting');

    const meetLink = `https://${JITSI_DOMAIN}/${meetingTitle}-${meetingId}`;

    return {
        success: true,
        meetingId: meetingId,
        meetLink: meetLink,
        meetingTitle: meetingDetails.title,
        description: meetingDetails.description || '',
        date: meetingDetails.date,
        startTime: meetingDetails.startTime,
        endTime: meetingDetails.endTime,
        attendees: meetingDetails.attendees || [],
        createdAt: new Date().toISOString()
    };
};

// Generate a custom meeting link with specific name
export const generateMeetingLink = (meetingName) => {
    const sanitizedName = meetingName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    const uniqueId = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    return `https://${JITSI_DOMAIN}/${sanitizedName}-${uniqueId}`;
};

// Get embed URL for iframe
export const getEmbedUrl = (meetLink) => {
    return `${meetLink}?embed=true`;
};

// Format meeting time for display
export const formatMeetingTime = (startTime, endTime) => {
    if (!startTime) return '';
    let timeStr = startTime;
    if (endTime) {
        timeStr += ` - ${endTime}`;
    }
    return timeStr;
};

export default {
    createJitsiMeeting,
    generateMeetingLink,
    getEmbedUrl,
    formatMeetingTime
};
