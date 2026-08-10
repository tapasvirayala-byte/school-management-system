import React, { useState, useEffect } from 'react';
import { CalendarCheck, Save, CheckCircle, XCircle, Clock, ShieldCheck, Send, MessageSquare, PhoneCall } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AttendancePage() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'TEACHER';
  const isTeacherOrAdmin = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL' || user?.role === 'TEACHER';

  // Teacher assigned class parsing
  const teacherAssignedClass = user?.assignedClass || '10th sec-A';
  const assignedParts = teacherAssignedClass.split(' ');
  const teacherGrade = assignedParts[0] || '10th';
  const teacherSec = assignedParts[1] || 'sec-A';

  const getTodayLocalDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedClass, setSelectedClass] = useState(isTeacher ? teacherGrade : '10th');
  const [selectedSection, setSelectedSection] = useState(isTeacher ? teacherSec : 'sec-A');
  const [selectedDate, setSelectedDate] = useState(getTodayLocalDate);

  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [remarksMap, setRemarksMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [studentSummary, setStudentSummary] = useState(null);

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const fetchAttendanceData = async () => {
    setLoading(true);
    setSuccessMsg('');
    try {
      if (isTeacherOrAdmin) {
        const targetClass = isTeacher ? teacherGrade : selectedClass;
        const targetSection = isTeacher ? teacherSec : selectedSection;

        const stdRes = await apiRequest(`/students?className=${encodeURIComponent(targetClass)}&section=${encodeURIComponent(targetSection)}`);
        const list = stdRes.students || [];
        setStudents(list);

        const attRes = await apiRequest(`/attendance?className=${encodeURIComponent(targetClass)}&section=${encodeURIComponent(targetSection)}&date=${selectedDate}`);
        const existingAtt = attRes.attendance || [];

        const initialAtt = {};
        const initialRem = {};

        list.forEach(s => {
          const rec = existingAtt.find(a => String(a.rollNo) === String(s.rollNo));
          initialAtt[s.rollNo] = rec ? rec.status : 'PRESENT';
          initialRem[s.rollNo] = rec ? (rec.remarks || '') : '';
        });

        setAttendanceMap(initialAtt);
        setRemarksMap(initialRem);
      } else {
        const roll = user?.rollNo || user?.childRollNo || '101';
        const res = await apiRequest(`/attendance/summary/${roll}`);
        setStudentSummary(res);
      }
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTeacher) {
      setSelectedClass(teacherGrade);
      setSelectedSection(teacherSec);
    }
    fetchAttendanceData();
  }, [selectedClass, selectedSection, selectedDate, user, isTeacher]);

  const handleStatusChange = (rollNo, newStatus) => {
    setAttendanceMap(prev => ({ ...prev, [rollNo]: newStatus }));
  };

  const handleSaveAttendance = async () => {
    try {
      const records = students.map(s => ({
        studentId: s.id,
        rollNo: s.rollNo,
        studentName: s.name,
        status: attendanceMap[s.rollNo] || 'PRESENT',
        remarks: remarksMap[s.rollNo] || ''
      }));

      await apiRequest('/attendance/batch', 'POST', {
        className: isTeacher ? teacherGrade : selectedClass,
        section: isTeacher ? teacherSec : selectedSection,
        date: selectedDate,
        records
      });

      const absentCount = records.filter(r => r.status === 'ABSENT').length;
      setSuccessMsg(`Attendance saved for ${records.length} students (${absentCount} marked ABSENT).`);
      setTimeout(() => setSuccessMsg(''), 4500);
    } catch (err) {
      alert(err.message || 'Failed to save attendance.');
    }
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach(s => { updated[s.rollNo] = status; });
    setAttendanceMap(updated);
  };

  // Browser-Direct Parent Notification Helper (Zero Backend Required!)
  const getParentMessageText = (student) => {
    const cls = isTeacher ? teacherGrade : selectedClass;
    const sec = isTeacher ? teacherSec : selectedSection;
    return `Dear Parent, your child ${student.name} (Roll #${student.rollNo}, Class ${cls} ${sec}) was marked ABSENT today (${selectedDate}). Please contact Springfield Academy if you have any questions.`;
  };

  const sendDirectWhatsAppAlert = (student) => {
    const phone = (student.parentPhone || '').replace(/\D/g, '');
    const text = encodeURIComponent(getParentMessageText(student));
    const url = phone ? `https://api.whatsapp.com/send?phone=${phone}&text=${text}` : `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
  };

  const sendDirectSMSAlert = (student) => {
    const phone = (student.parentPhone || '').replace(/\D/g, '');
    const text = encodeURIComponent(getParentMessageText(student));
    window.location.href = `sms:${phone}?body=${text}`;
  };

  const absentStudents = students.filter(s => (attendanceMap[s.rollNo] || 'PRESENT') === 'ABSENT');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Attendance</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Daily class attendance matrix and instant direct parent alerts</p>
        </div>

        {isTeacherOrAdmin && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary btn-sm" onClick={handleSaveAttendance} disabled={students.length === 0}>
              <Save size={14} /> Save Attendance
            </button>
          </div>
        )}
      </div>

      {isTeacher && (
        <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(6,182,212,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)', fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <ShieldCheck size={16} /> Class Teacher Mode: <strong>Class {teacherGrade} ({teacherSec})</strong>
        </div>
      )}

      {successMsg && (
        <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid var(--accent-emerald)', color: '#10b981', padding: '0.75rem 1.25rem', borderRadius: '10px', fontWeight: 600, fontSize: '0.9rem' }}>
          ✅ {successMsg}
        </div>
      )}

      {isTeacherOrAdmin ? (
        <>
          {/* Controls Bar */}
          <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Grade</label>
                  <select
                    className="form-control"
                    style={{ width: '130px' }}
                    value={selectedClass}
                    disabled={isTeacher}
                    onChange={(e) => setSelectedClass(e.target.value)}
                  >
                    {indianGrades.map(g => <option key={g} value={g}>{g} Grade</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Section</label>
                  <select
                    className="form-control"
                    style={{ width: '110px' }}
                    value={selectedSection}
                    disabled={isTeacher}
                    onChange={(e) => setSelectedSection(e.target.value)}
                  >
                    <option value="sec-A">sec-A</option>
                    <option value="sec-B">sec-B</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Date</label>
                  <input
                    type="date"
                    className="form-control"
                    style={{ width: '160px' }}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>

              {students.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => markAll('PRESENT')}>
                    All Present
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => markAll('ABSENT')}>
                    All Absent
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Absent Parents Quick Alert Banner */}
          {absentStudents.length > 0 && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(244,63,94,0.1)', border: '1px solid var(--accent-rose)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-rose)', fontWeight: 700 }}>
                ⚠️ {absentStudents.length} student(s) marked ABSENT today. Send direct parent alerts below:
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {absentStudents.map(abs => (
                  <button
                    key={abs.id}
                    className="btn btn-sm"
                    style={{ background: '#25D366', color: '#fff', fontSize: '0.725rem', padding: '0.25rem 0.55rem' }}
                    onClick={() => sendDirectWhatsAppAlert(abs)}
                    title={`Send WhatsApp Alert to Parent of ${abs.name}`}
                  >
                    <MessageSquare size={12} /> Alert {abs.name} Parent
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Roster Table */}
          <div className="glass-panel">
            {students.length > 0 ? (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th style={{ textAlign: 'center' }}>Mark Status</th>
                      <th>Parent Alert (Direct Frontend)</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => {
                      const currentStatus = attendanceMap[s.rollNo] || 'PRESENT';
                      const isAbsent = currentStatus === 'ABSENT';

                      return (
                        <tr key={s.id}>
                          <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>#{s.rollNo}</td>
                          <td style={{ fontWeight: 600 }}>
                            {s.name}
                            <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Parent: {s.parentName || 'N/A'} ({s.parentPhone || 'N/A'})</div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'inline-flex', gap: '0.35rem', background: 'var(--bg-input)', padding: '0.25rem', borderRadius: '20px' }}>
                              <button
                                className={`btn btn-sm ${currentStatus === 'PRESENT' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.25rem 0.65rem', borderRadius: '15px', fontSize: '0.75rem' }}
                                onClick={() => handleStatusChange(s.rollNo, 'PRESENT')}
                              >
                                <CheckCircle size={12} /> Present
                              </button>
                              <button
                                className={`btn btn-sm ${currentStatus === 'ABSENT' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.25rem 0.65rem', borderRadius: '15px', fontSize: '0.75rem', background: currentStatus === 'ABSENT' ? 'var(--accent-rose)' : undefined }}
                                onClick={() => handleStatusChange(s.rollNo, 'ABSENT')}
                              >
                                <XCircle size={12} /> Absent
                              </button>
                              <button
                                className={`btn btn-sm ${currentStatus === 'LATE' ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.25rem 0.65rem', borderRadius: '15px', fontSize: '0.75rem', background: currentStatus === 'LATE' ? 'var(--accent-amber)' : undefined }}
                                onClick={() => handleStatusChange(s.rollNo, 'LATE')}
                              >
                                <Clock size={12} /> Late
                              </button>
                            </div>
                          </td>
                          <td>
                            {isAbsent ? (
                              <div style={{ display: 'flex', gap: '0.35rem' }}>
                                <button
                                  className="btn btn-sm"
                                  style={{ background: '#25D366', color: '#ffffff', fontSize: '0.725rem', padding: '0.2rem 0.5rem' }}
                                  onClick={() => sendDirectWhatsAppAlert(s)}
                                  title="Send instant WhatsApp message to parent"
                                >
                                  <MessageSquare size={12} /> WhatsApp Alert
                                </button>
                                <button
                                  className="btn btn-sm btn-secondary"
                                  style={{ fontSize: '0.725rem', padding: '0.2rem 0.5rem' }}
                                  onClick={() => sendDirectSMSAlert(s)}
                                  title="Send instant SMS to parent mobile"
                                >
                                  <Send size={12} /> SMS Alert
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>Present (No Alert Needed)</span>
                            )}
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-control"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                              placeholder="Reason for absence/late..."
                              value={remarksMap[s.rollNo] || ''}
                              onChange={(e) => setRemarksMap({ ...remarksMap, [s.rollNo]: e.target.value })}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No students enrolled in Class {selectedClass}-{selectedSection}. Populate students via sheet upload first.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="glass-panel">
          <p style={{ color: 'var(--text-muted)' }}>Select student record to view summary.</p>
        </div>
      )}
    </div>
  );
}
