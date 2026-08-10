import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  CalendarCheck,
  CreditCard,
  AlertTriangle,
  Sparkles,
  Clock,
  Eye,
  Activity,
  Award,
  ShieldCheck,
  Filter,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import StatCard from '../components/StatCard';
import NoticeBoard from '../components/NoticeBoard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function DashboardPage({ setCurrentPage }) {
  const { user } = useAuth();
  const role = user?.role || 'PRINCIPAL';
  const isTeacher = role === 'TEACHER';
  const isAdminOrPrincipal = role === 'ADMIN' || role === 'PRINCIPAL';

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    attendanceRate: 0,
    feesCollected: 0,
    feesPending: 0,
    averageSchoolGpa: 0.0,
    assignedClass: null
  });

  const [upcomingExams, setUpcomingExams] = useState([]);
  const [lowAttendanceList, setLowAttendanceList] = useState([]);
  const [teacherActivities, setTeacherActivities] = useState([]);
  const [classPerformance, setClassPerformance] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dropdown states for Admin/Principal Active Student Inspection
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await apiRequest('/dashboard/stats');
        if (res.stats) setStats(res.stats);
        if (res.upcomingExams) setUpcomingExams(res.upcomingExams);
        if (res.lowAttendanceList) setLowAttendanceList(res.lowAttendanceList);
        if (res.teacherActivities) setTeacherActivities(res.teacherActivities);
        if (res.classPerformance) setClassPerformance(res.classPerformance);
        if (res.notices) setNotices(res.notices);
      } catch (err) {
        console.warn('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Compute Active Students Count based on selected Grade and Section dropdowns
  const isFiltered = Boolean(selectedGradeFilter || selectedSectionFilter);

  const filteredClassItems = classPerformance.filter(cp => {
    const parts = cp.className.split('-'); // e.g. ["10th", "sec", "A"] or ["10th", "sec", "B"]
    const gradePart = parts[0] || '';
    const secPart = parts.slice(1).join('-') || '';

    const matchGrade = !selectedGradeFilter || gradePart.toLowerCase() === selectedGradeFilter.toLowerCase();
    const matchSec = !selectedSectionFilter || secPart.toLowerCase() === selectedSectionFilter.toLowerCase() || secPart.toLowerCase().endsWith(selectedSectionFilter.toLowerCase().replace('sec-', ''));

    return matchGrade && matchSec;
  });

  const displayedStudentCount = isTeacher
    ? stats.totalStudents
    : (!isFiltered ? stats.totalStudents : filteredClassItems.reduce((sum, item) => sum + (item.totalStudents || 0), 0));

  const filterLabel = [
    selectedGradeFilter ? `${selectedGradeFilter} Grade` : '',
    selectedSectionFilter ? selectedSectionFilter : ''
  ].filter(Boolean).join(' ');

  const displayedClassTitle = isTeacher
    ? "Class Active Students"
    : (!isFiltered ? "Active Students" : `Active Students (${filterLabel})`);

  const displayedTrendText = isTeacher
    ? `Class ${stats.assignedClass || user?.assignedClass || '10th sec-A'}`
    : (!isFiltered ? "School-wide (LKG - 10th)" : `Filter: ${filterLabel}`);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Banner */}
      <div
        className="glass-panel"
        style={{
          background: role === 'PRINCIPAL'
            ? 'linear-gradient(135deg, rgba(6,182,212,0.2) 0%, rgba(99,102,241,0.18) 100%)'
            : isTeacher
            ? 'linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(6,182,212,0.15) 100%)'
            : 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.15) 100%)',
          borderColor: isTeacher ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {role === 'PARENT' ? `Parent Portal (${user?.childName || 'Student'}, Roll #${user?.childRollNo || '101'})` : role === 'TEACHER' ? `Dashboard (${stats.assignedClass || user?.assignedClass || '10th sec-A'})` : 'Dashboard'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.825rem', marginTop: '0.15rem' }}>
            Springfield Academy • Academic Term 2026
          </p>
        </div>


        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setCurrentPage('analytics')}>
            <Sparkles size={14} /> AI Risk Predictor
          </button>
          {role !== 'TEACHER' && role !== 'PARENT' && (
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage('teachers')}>
              <UserCheck size={14} /> Faculty Roster
            </button>
          )}
        </div>
      </div>

      {/* Teacher Class Restricted Access Banner */}
      {isTeacher && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-cyan)', padding: '0.85rem 1.25rem', marginBottom: 0, background: 'rgba(6,182,212,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', fontWeight: 700, fontSize: '0.9rem' }}>
            <ShieldCheck size={18} /> Assigned Class Roster Mode: {stats.assignedClass || user?.assignedClass || '10th sec-A'}
          </div>
          <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Active students count and attendance metrics reflect your assigned class <strong>{stats.assignedClass || user?.assignedClass || '10th sec-A'}</strong>. School-wide statistics are available on Principal & Admin dashboards.
          </div>
        </div>
      )}

      {/* Admin / Principal Dropdowns to Select Grade (LKG to 10th) and Section */}
      {isAdminOrPrincipal && (
        <div className="glass-panel" style={{ padding: '0.85rem 1.25rem', marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-main)' }}>
              <Filter size={16} color="var(--accent-primary)" /> Select Class & Section to Inspect Student Count:
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Grade Selector Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Grade:</span>
                <select
                  className="form-control"
                  style={{ width: '150px' }}
                  value={selectedGradeFilter}
                  onChange={(e) => setSelectedGradeFilter(e.target.value)}
                >
                  <option value="">All Grades (LKG - 10th)</option>
                  {indianGrades.map(g => (
                    <option key={g} value={g}>{g} Grade</option>
                  ))}
                </select>
              </div>

              {/* Section Selector Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Section:</span>
                <select
                  className="form-control"
                  style={{ width: '130px' }}
                  value={selectedSectionFilter}
                  onChange={(e) => setSelectedSectionFilter(e.target.value)}
                >
                  <option value="">All Sections</option>
                  <option value="sec-A">sec-A</option>
                  <option value="sec-B">sec-B</option>
                </select>
              </div>

              {/* Reset Dropdowns Button */}
              {isFiltered && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSelectedGradeFilter('');
                    setSelectedSectionFilter('');
                  }}
                  title="Reset Filter"
                >
                  <RotateCcw size={14} /> Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* KPI Stat Cards Grid */}
      <div className="grid-stats">
        <StatCard
          title={displayedClassTitle}
          value={displayedStudentCount}
          icon={Users}
          trend="up"
          trendValue={displayedTrendText}
          gradient="var(--grad-primary)"
        />
        <StatCard
          title="Faculty Teachers"
          value={stats.totalTeachers}
          icon={UserCheck}
          iconBg="rgba(6, 182, 212, 0.15)"
          iconColor="#06b6d4"
          trend="up"
          trendValue="Active faculty staff"
          gradient="var(--grad-cyan)"
        />
        <StatCard
          title={isTeacher ? "Class Attendance Rate" : "School Attendance"}
          value={`${stats.attendanceRate}%`}
          icon={CalendarCheck}
          iconBg="rgba(16, 185, 129, 0.15)"
          iconColor="#10b981"
          trend="up"
          trendValue={isTeacher ? "Assigned class average" : "School-wide average"}
          gradient="var(--grad-emerald)"
        />
        <StatCard
          title="Fee Revenue"
          value={`₹${stats.feesCollected?.toLocaleString('en-IN')}`}
          icon={CreditCard}
          iconBg="rgba(245, 158, 11, 0.15)"
          iconColor="#f59e0b"
          trend="up"
          trendValue={`₹${stats.feesPending?.toLocaleString('en-IN')} pending`}
          gradient="var(--grad-amber)"
        />
      </div>

      {/* Main Content Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Low Attendance Alert Widget */}
          {lowAttendanceList.length > 0 && (
            <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-rose)' }}>
              <div className="panel-header">
                <h3 className="panel-title" style={{ color: 'var(--accent-rose)' }}>
                  <AlertTriangle size={20} /> Attendance Intervention (&lt; 75%)
                </h3>
                <span className="badge badge-danger">{lowAttendanceList.length} Students At Risk</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {lowAttendanceList.map((item, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.85rem', background: 'rgba(244,63,94,0.1)', borderRadius: '8px' }}
                  >
                    <div>
                      <span style={{ fontWeight: 700 }}>{item.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '0.5rem' }}>Roll #{item.rollNo}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontWeight: 800, color: 'var(--accent-rose)' }}>{item.pct}% Attendance</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => setCurrentPage('analytics')}>
                        AI Risk Prediction
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Announcements Feed */}
          <NoticeBoard notices={notices} />
        </div>

        {/* Right Column: Scheduled Exams & Shortcuts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel">
            <div className="panel-header">
              <h3 className="panel-title">
                <Clock size={18} color="var(--accent-cyan)" /> Scheduled Exams
              </h3>
              <a href="#exams" onClick={(e) => { e.preventDefault(); setCurrentPage('exams'); }} style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 }}>
                View All
              </a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {upcomingExams.length > 0 ? (
                upcomingExams.map((ex) => (
                  <div
                    key={ex.id}
                    style={{ padding: '0.75rem', borderRadius: '10px', background: 'var(--bg-card-hover)', border: '1px solid var(--border-color)' }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{ex.title}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.35rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                      <span>Class {ex.className}</span>
                      <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>📅 {ex.examDate}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No upcoming examinations scheduled.
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel">
            <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
              🔍 {role === 'PARENT' ? 'Parent Portal Quick Shortcuts' : isTeacher ? 'Teacher Quick Shortcuts' : 'Principal Quick Shortcuts'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => setCurrentPage('students')}>
                🎓 {role === 'PARENT' ? 'View Child Academic Profile & Marks' : 'View Class Roster'}
              </button>
              {role !== 'TEACHER' && role !== 'PARENT' && (
                <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => setCurrentPage('teachers')}>
                  👨‍🏫 View Faculty Roster & Subjects
                </button>
              )}
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => setCurrentPage('attendance')}>
                📝 Monitor Attendance Records
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => setCurrentPage('fees')}>
                💳 View Fee Receipts & Dues
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
