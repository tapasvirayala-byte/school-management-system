# 🎓 EduPulse - School Management System (Full-Stack)

A comprehensive, production-grade **School Management System** built with **React** (Frontend), **Node.js & Express** (Backend REST API), **SQLite Database** (with populated realistic demo dataset), **JWT Role-Based Access Control (RBAC)**, interactive dashboards, attendance matrix, exam results & printable report card generator, fee management with printable receipts, weekly timetables, and **AI Performance Analytics**.

---

## 🌟 Key Features

- **👑 Role-Based Access Control (RBAC)**: Support for `ADMIN`, `TEACHER`, `STUDENT`, and `PARENT` roles.
- **⚡ Instant 1-Click Demo Login Bar**: Switch between Admin, Teacher, Student, and Parent views seamlessly.
- **🎓 Student Management**: Add, edit, search, and filter students by Roll No, Class, and Section with duplicate prevention.
- **👨‍🏫 Faculty & Teacher Directory**: Track teacher qualifications, subjects, and assigned classes.
- **📚 Classes & Curriculum**: Organize grade levels, classroom numbers, and subject rosters.
- **📝 Attendance Matrix**: Daily batch marking grid with Present, Absent, and Late status tracking + low attendance (< 75%) risk alerts.
- **📊 Exams & Results**: Exam scheduling, subject marks entry, automatic total, percentage, GPA & grade calculations, and printable **Official Academic Transcripts**.
- **💳 Fee Management**: Invoice breakdown (Tuition, Transport, Hostel), payment status tracking, online payment demo, and printable **Fee Payment Receipts**.
- **📅 Dynamic Timetable Grid**: Day-by-day weekly lecture schedules per class.
- **🤖 AI Performance Predictor**: ML-inspired score prediction, confidence score, academic risk level indicator (Star Student, Low Risk, Moderate Risk, High Risk Alert), and actionable insights.
- **🌙 Dark / Light Glassmorphic UI**: Vibrant, responsive modern styling built with CSS variables.

---

## 📂 Project Structure

```
school-management/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Header, Sidebar, StatCards, DataTable, Modal, ReportCardModal, ReceiptModal, NoticeBoard
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Login, Register, Dashboard, Students, Teachers, Classes, Attendance, Exams, Fees, Timetable, AI Analytics
│   │   ├── services/           # REST API client
│   │   ├── styles/             # CSS Design system (Glassmorphic theme)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # Node.js + Express REST API Backend
│   ├── config/                 # Database configuration (JSON/SQLite engine)
│   ├── controllers/            # Auth, Student, Teacher, Class, Attendance, Exam, Fee, Notice, Analytics, Dashboard
│   ├── middleware/             # JWT Auth & Role permission guards
│   ├── routes/                 # Express API routes
│   ├── utils/                  # Seed script, JWT & Grade helpers
│   ├── server.js               # Main Express application server
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Start Backend Server
```bash
cd server
npm install
npm run seed     # Seeds realistic dataset (Students, Teachers, Exams, Fees, Attendance)
npm start        # Launches Express REST API on http://localhost:5000
```

### 2. Start Frontend Application
```bash
cd client
npm install
npm run dev      # Launches React app on http://localhost:3000
```

---

## 🔐 Pre-configured Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **👑 Admin** | `admin@school.com` | `admin123` |
| **👨‍🏫 Teacher** | `teacher@school.com` | `teacher123` |
| **🎓 Student** | `student@school.com` | `student123` |
| **👨‍👩‍👧 Parent** | `parent@school.com` | `parent123` |
