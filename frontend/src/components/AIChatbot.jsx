// AI Chatbot Component - Smart HR Assistant with Local Knowledge Base
import { useState, useEffect, useRef } from 'react'

// Knowledge base for HR-related questions
const knowledgeBase = {
    leave: {
        keywords: ['leave', 'vacation', 'holiday', 'time off', 'sick', 'casual', 'annual', 'wfh', 'work from home'],
        responses: [
            "To apply for leave, go to the 'My Leaves' section in your dashboard and click 'Apply for Leave'. You'll need to specify the leave type, dates, and reason.",
            "Leave requests are typically reviewed by your manager and HR. You'll receive a notification once your leave is approved or rejected.",
            "The available leave types are: Casual Leave, Sick Leave, Annual Leave, Work From Home, and Emergency Leave.",
            "You can check your leave balance in the 'My Leaves' section of your dashboard.",
            "For urgent leave requests, please contact your manager directly."
        ]
    },
    payslip: {
        keywords: ['payslip', 'salary', 'payment', 'pay', 'salary', 'allowance', 'deduction'],
        responses: [
            "You can view and download your payslips in the 'Payslips' section of your dashboard.",
            "Your payslip shows your basic salary, deductions, and net salary for each month.",
            "Deductions typically include tax, insurance, and other applicable deductions as per company policy.",
            "If you have questions about your salary, please contact the HR department.",
            "Payslips are generated at the end of each month."
        ]
    },
    profile: {
        keywords: ['profile', 'details', 'information', 'personal', 'update', 'edit'],
        responses: [
            "You can view and update your profile in the 'My Profile' section.",
            "Please ensure your contact details and emergency contacts are always up to date.",
            "To update your profile information, click on 'My Profile' and then 'Edit Profile'.",
            "Your profile includes your personal details, contact information, and employment details."
        ]
    },
    attendance: {
        keywords: ['attendance', 'present', 'absent', 'late', 'regular', 'working hours', 'check in', 'check out'],
        responses: [
            "Attendance is tracked based on your login/logout times in the system.",
            "Please ensure you check in and check out daily through the employee portal.",
            "For any attendance issues, please contact your manager or HR.",
            "Regular attendance is important for performance reviews."
        ]
    },
    meeting: {
        keywords: ['meeting', 'meetings', 'schedule', 'calendar', 'video call', 'google meet', 'jitsi'],
        responses: [
            "You can view upcoming meetings in the 'Meetings' section of your dashboard.",
            "To schedule a new meeting, go to the Meetings section and click 'Schedule Meeting'.",
            "Meeting links are sent to your email and are also available in the dashboard.",
            "You can integrate with Google Calendar for meeting scheduling."
        ]
    },
    project: {
        keywords: ['project', 'projects', 'task', 'tasks', 'assignment', 'work'],
        responses: [
            "You can view your assigned projects in the 'My Projects' section.",
            "Project details include task descriptions, deadlines, and status updates.",
            "If you have questions about your tasks, please contact your project manager.",
            "You can log your efforts for each task in the 'My Efforts' section."
        ]
    },
    hr: {
        keywords: ['hr', 'human resources', 'policy', 'policies', 'company', 'rules', 'guidelines'],
        responses: [
            "For HR policies, please refer to the company employee handbook.",
            "If you have HR-related questions, you can contact the HR team through the dashboard.",
            "Company policies include leave policy, attendance policy, code of conduct, and more.",
            "HR is here to help you with any concerns about your employment."
        ]
    },
    greeting: {
        keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings'],
        responses: [
            "Hello! How can I help you today?",
            "Hi there! I'm here to help you with any HR-related questions.",
            "Welcome! What can I assist you with?"
        ]
    },
    thanks: {
        keywords: ['thank', 'thanks', 'appreciate', 'grateful'],
        responses: [
            "You're welcome! Is there anything else I can help you with?",
            "Happy to help! Feel free to ask more questions.",
            "No problem! Let me know if you need further assistance."
        ]
    },
    default: {
        keywords: [],
        responses: [
            "I understand. For more specific help, please contact your HR department or manager.",
            "That's a great question. You can find more information in the relevant section of your dashboard.",
            "I'd recommend checking the 'Help' section or contacting HR for detailed information on this topic.",
            "For personalized assistance, please reach out to the HR team.",
            "Is there something specific I can help you with? Try asking about leaves, payslips, meetings, or projects."
        ]
    }
}

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm StaffX HR Assistant. I can help you with:\n\n• Leave requests & policies\n• Payslip information\n• Profile & attendance\n• Meeting schedules\n• Project details\n• Company policies\n\nHow can I assist you today?", sender: 'ai' }
    ])
    const [inputText, setInputText] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    // Find best matching response
    const getResponse = (userInput) => {
        const input = userInput.toLowerCase()

        // Check each category
        for (const [category, data] of Object.entries(knowledgeBase)) {
            if (category === 'default') continue

            // Check if any keyword matches
            const hasMatch = data.keywords.some(keyword => input.includes(keyword))
            if (hasMatch) {
                const responses = data.responses
                return responses[Math.floor(Math.random() * responses.length)]
            }
        }

        // Return default response if no match
        return knowledgeBase.default.responses[Math.floor(Math.random() * knowledgeBase.default.responses.length)]
    }

    const sendMessage = async () => {
        if (!inputText.trim() || isLoading) return

        const userMessage = {
            id: Date.now(),
            text: inputText,
            sender: 'user'
        }

        setMessages(prev => [...prev, userMessage])
        setInputText('')
        setIsLoading(true)

        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500))

        const aiResponse = getResponse(inputText)

        const aiMessage = {
            id: Date.now() + 1,
            text: aiResponse,
            sender: 'ai'
        }

        setMessages(prev => [...prev, aiMessage])
        setIsLoading(false)
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const quickReplies = [
        "How do I apply for leave?",
        "Where can I find my payslip?",
        "How do I update my profile?",
        "When are meetings scheduled?"
    ]

    const handleQuickReply = (reply) => {
        setInputText(reply)
    }

    return (
        <>
            {/* Chat Toggle Button */}
            <button
                className="chat-toggle-btn"
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    transition: 'transform 0.3s ease'
                }}
            >
                {isOpen ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                    </svg>
                ) : (
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
                    </svg>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div
                    className="chat-window"
                    style={{
                        position: 'fixed',
                        bottom: '90px',
                        right: '20px',
                        width: '380px',
                        height: '500px',
                        background: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                        display: 'flex',
                        flexDirection: 'column',
                        zIndex: 1000,
                        overflow: 'hidden'
                    }}
                >
                    {/* Chat Header */}
                    <div
                        style={{
                            padding: '16px 20px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px'
                        }}
                    >
                        <div
                            style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                        </div>
                        <div>
                            <div style={{ fontWeight: '600', fontSize: '16px' }}>StaffX HR Assistant</div>
                            <div style={{ fontSize: '12px', opacity: 0.9 }}>Online • Always here to help</div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            overflow: 'auto',
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                            background: '#f8f9fa'
                        }}
                    >
                        {messages.map(message => (
                            <div
                                key={message.id}
                                style={{
                                    display: 'flex',
                                    justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start'
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: '85%',
                                        padding: '12px 16px',
                                        borderRadius: message.sender === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                        background: message.sender === 'user'
                                            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                            : 'white',
                                        color: message.sender === 'user' ? 'white' : '#333',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                        fontSize: '14px',
                                        lineHeight: '1.5',
                                        whiteSpace: 'pre-wrap'
                                    }}
                                >
                                    {message.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                <div
                                    style={{
                                        padding: '12px 16px',
                                        borderRadius: '16px 16px 16px 4px',
                                        background: 'white',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                    }}
                                >
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#667eea', animation: 'pulse 1s infinite' }}></div>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#667eea', animation: 'pulse 1s infinite 0.2s' }}></div>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#667eea', animation: 'pulse 1s infinite 0.4s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Replies */}
                    {!isLoading && messages.length < 3 && (
                        <div style={{ padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: '6px', borderTop: '1px solid #eee' }}>
                            {quickReplies.map((reply, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleQuickReply(reply)}
                                    style={{
                                        padding: '6px 12px',
                                        fontSize: '12px',
                                        borderRadius: '16px',
                                        border: '1px solid #667eea',
                                        background: 'transparent',
                                        color: '#667eea',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div
                        style={{
                            padding: '16px',
                            borderTop: '1px solid #eee',
                            background: 'white',
                            display: 'flex',
                            gap: '10px'
                        }}
                    >
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message..."
                            style={{
                                flex: 1,
                                padding: '12px 16px',
                                borderRadius: '24px',
                                border: '1px solid #ddd',
                                outline: 'none',
                                fontSize: '14px'
                            }}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={isLoading || !inputText.trim()}
                            style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                cursor: isLoading || !inputText.trim() ? 'not-allowed' : 'pointer',
                                opacity: isLoading || !inputText.trim() ? 0.6 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes pulse {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-4px); }
                }
            `}</style>
        </>
    )
}

export default AIChatbot
