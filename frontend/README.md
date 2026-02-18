# HRMS Frontend

A minimal and user-friendly React frontend for the HRMS (Human Resource Management System) built with Vite.

## Features

### HR Admin Features
- **Dashboard** - Overview of employees, pending leave requests, active projects, and meetings
- **Employees** - Add, view, edit, and manage employees with HR-assigned credentials
- **Leave Requests** - Review and approve/reject employee leave applications
- **Payslips** - Generate and manage employee salary slips

### Employee Features
- **Dashboard** - Personal dashboard with leave balance and quick actions
- **My Leaves** - Apply for leave and track application status
- **My Payslips** - View and download salary slips

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will run at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
frontend/
├── src/
│   ├── App.jsx         # Main application with routing
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Login Credentials (Demo)

### HR Admin
- **Username:** `admin`
- **Password:** `admin123`

### Employees
| Employee ID | Username | Password |
|-------------|----------|----------|
| EMP001 | John Doe | `emp123` |
| EMP002 | Jane Smith | `emp123` |
| EMP003 | Mike Johnson | `emp123` |

You can also login with email: `john@company.com` / `emp123`

## API Integration

The frontend is configured to proxy API requests to `http://localhost:8080`. Ensure the backend is running before using API features.

### API Endpoints Used
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create new employee
- `GET /api/admins/list` - Get admin details

## Design Principles

- **Minimal Design** - Clean, clutter-free interface
- **User-Friendly** - Intuitive navigation and clear actions
- **Responsive** - Works on desktop and mobile
- **Fast** - Built with Vite for quick load times
