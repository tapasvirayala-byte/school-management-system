import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Layers, Zap, ShieldCheck, UserCheck, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import ClassStudentImporterModal from '../components/ClassStudentImporterModal';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ClassesPage() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'TEACHER';
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const teacherAssignedClass = user?.assignedClass || '10th sec-A';
  const assignedParts = teacherAssignedClass.split(' ');
  const teacherGrade = assignedParts[0] || '10th';
  const teacherSec = assignedParts[1] || 'sec-A';

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachersList, setTeachersList] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);

  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isAssignTeacherModalOpen, setIsAssignTeacherModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  // Class-specific Student Importer Modal States
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [targetImportClass, setTargetImportClass] = useState('10th');
  const [targetImportSection, setTargetImportSection] = useState('sec-A');

  const [selectedClassForAssign, setSelectedClassForAssign] = useState(null);
  const [selectedTeacherName, setSelectedTeacherName] = useState('Unassigned');

  const [statusMsg, setStatusMsg] = useState('');

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [classFormData, setClassFormData] = useState({ className: '10th', section: 'sec-A', roomNo: 'Room 303', classTeacher: 'Unassigned' });
  const [subjectFormData, setSubjectFormData] = useState({ name: '', code: '', className: '10th', teacher: 'Unassigned' });
  const [calendarFormData, setCalendarFormData] = useState({ title: '', date: new Date().toISOString().split('T')[0], category: 'Gazetted Holiday', description: '' });

  const fetchData = async () => {
    try {
      const classRes = await apiRequest('/academic/classes');
      const subjectRes = await apiRequest('/academic/subjects');
      const teacherRes = await apiRequest('/teachers');
      const calRes = await apiRequest('/academic/calendar');

      setClasses(classRes.classes || []);
      setSubjects(subjectRes.subjects || []);
      setTeachersList(teacherRes.teachers || []);
      setCalendarEvents(calRes.calendar || []);
    } catch (err) {
      console.error('Error fetching academic data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/academic/classes', 'POST', classFormData);
      setIsClassModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to create class');
    }
  };

  const handleBatchGenerate = async () => {
    try {
      const res = await apiRequest('/academic/classes/batch-generate', 'POST');
      setStatusMsg(res.message || 'All classrooms generated.');
      fetchData();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to batch generate classes.');
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/academic/subjects', 'POST', subjectFormData);
      setIsSubjectModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to create subject');
    }
  };

  const handleOpenAssignModal = (cls) => {
    setSelectedClassForAssign(cls);
    setSelectedTeacherName(cls.classTeacher || 'Unassigned');
    setIsAssignTeacherModalOpen(true);
  };

  const handleSaveClassTeacherAssignment = async (e) => {
    e.preventDefault();
    if (!selectedClassForAssign) return;

    try {
      const res = await apiRequest(`/academic/classes/${selectedClassForAssign.id}/assign-teacher`, 'PUT', { classTeacher: selectedTeacherName });
      setStatusMsg(res.message || `Assigned ${selectedTeacherName}`);
      setIsAssignTeacherModalOpen(false);
      fetchData();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to assign class teacher');
    }
  };

  const handleAddCalendarEvent = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/academic/calendar', 'POST', calendarFormData);
      setIsCalendarModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to add calendar event');
    }
  };

  const handleDeleteCalendarEvent = async (id) => {
    if (!window.confirm('Delete this calendar event?')) return;
    try {
      await apiRequest(`/academic/calendar/${id}`, 'DELETE');
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete calendar event');
    }
  };

  const sortedGradeList = indianGrades.filter(grade =>
    classes.some(c => c.className.toLowerCase() === grade.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Classes & Subjects</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Classroom rosters (LKG to 10th), teacher assignments, and academic calendar</p>
        </div>

        {isAdminOrPrincipal && (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleBatchGenerate}>
              <Zap size={14} color="var(--accent-amber)" /> Generate All Classes
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setIsClassModalOpen(true)}>
              <Plus size={14} /> Add Class
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setIsSubjectModalOpen(true)}>
              <Plus size={14} /> Add Subject
            </button>
          </div>
        )}
      </div>

      {isTeacher && (
        <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(6,182,212,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)', fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <ShieldCheck size={16} /> Assigned Class Teacher: <strong>Class {teacherGrade} ({teacherSec})</strong>
        </div>
      )}

      {statusMsg && (
        <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid var(--accent-emerald)', color: '#10b981', padding: '0.5rem 0.85rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.825rem' }}>
          ✅ {statusMsg}
        </div>
      )}

      {/* Class Roster */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            <Layers size={16} color="var(--accent-primary)" /> Classrooms ({classes.length})
          </h3>
          <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>LKG to 10th • sec-A & sec-B</span>
        </div>

        {sortedGradeList.length > 0 ? (
          sortedGradeList.map((grade) => {
            const secA = classes.find(c => c.className.toLowerCase() === grade.toLowerCase() && String(c.section).toLowerCase().includes('a'));
            const secB = classes.find(c => c.className.toLowerCase() === grade.toLowerCase() && String(c.section).toLowerCase().includes('b'));
            const otherSecs = classes.filter(c => c.className.toLowerCase() === grade.toLowerCase() && c !== secA && c !== secB);

            return (
              <div key={grade} className="glass-panel" style={{ marginBottom: 0, padding: '1rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--accent-cyan)', marginBottom: '0.75rem' }}>
                  Class {grade}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                  {/* Section A Card */}
                  {secA ? (
                    <div style={{
                      padding: '0.85rem',
                      background: 'var(--bg-card-hover)',
                      borderRadius: '10px',
                      border: (isTeacher && secA.className.toLowerCase() === teacherGrade.toLowerCase() && secA.section.toLowerCase() === teacherSec.toLowerCase()) ? '2px solid var(--accent-cyan)' : '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>Class {secA.className}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700, marginLeft: '0.4rem' }}>{secA.section}</span>
                        </div>
                        <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{secA.studentCount || 0} Students</span>
                      </div>

                      <div style={{ fontSize: '0.775rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '0.5rem' }}>
                        📍 {secA.roomNo || 'Classroom'}
                      </div>

                      <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)', fontSize: '0.775rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>Teacher: </span>
                          <strong style={{ color: secA.classTeacher && secA.classTeacher !== 'Unassigned' ? 'var(--accent-primary)' : 'var(--text-dim)' }}>
                            {secA.classTeacher || 'Unassigned'}
                          </strong>
                        </div>
                        {isAdminOrPrincipal && (
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.15rem 0.45rem', fontSize: '0.675rem' }}
                            onClick={() => handleOpenAssignModal(secA)}
                          >
                            <UserCheck size={11} /> Assign
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '0.75rem', border: '1px dashed var(--border-color)', borderRadius: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.775rem' }}>
                      sec-A Unconfigured
                    </div>
                  )}

                  {/* Section B Card */}
                  {secB ? (
                    <div style={{
                      padding: '0.85rem',
                      background: 'var(--bg-card-hover)',
                      borderRadius: '10px',
                      border: (isTeacher && secB.className.toLowerCase() === teacherGrade.toLowerCase() && secB.section.toLowerCase() === teacherSec.toLowerCase()) ? '2px solid var(--accent-cyan)' : '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>Class {secB.className}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700, marginLeft: '0.4rem' }}>{secB.section}</span>
                        </div>
                        <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{secB.studentCount || 0} Students</span>
                      </div>

                      <div style={{ fontSize: '0.775rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '0.5rem' }}>
                        📍 {secB.roomNo || 'Classroom'}
                      </div>

                      <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)', fontSize: '0.775rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>Teacher: </span>
                          <strong style={{ color: secB.classTeacher && secB.classTeacher !== 'Unassigned' ? 'var(--accent-primary)' : 'var(--text-dim)' }}>
                            {secB.classTeacher || 'Unassigned'}
                          </strong>
                        </div>
                        {isAdminOrPrincipal && (
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.15rem 0.45rem', fontSize: '0.675rem' }}
                            onClick={() => handleOpenAssignModal(secB)}
                          >
                            <UserCheck size={11} /> Assign
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: '0.75rem', border: '1px dashed var(--border-color)', borderRadius: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.775rem' }}>
                      sec-B Unconfigured
                    </div>
                  )}

                  {otherSecs.map(sec => (
                    <div key={sec.id} style={{ padding: '0.85rem', background: 'var(--bg-card-hover)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>Class {sec.className}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700, marginLeft: '0.4rem' }}>{sec.section}</span>
                        </div>
                        <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{sec.studentCount || 0} Students</span>
                      </div>

                      <div style={{ fontSize: '0.775rem', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '0.5rem' }}>
                        📍 {sec.roomNo || 'Classroom'}
                      </div>

                      <div style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)', fontSize: '0.775rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>Teacher: </span>
                          <strong style={{ color: sec.classTeacher && sec.classTeacher !== 'Unassigned' ? 'var(--accent-primary)' : 'var(--text-dim)' }}>
                            {sec.classTeacher || 'Unassigned'}
                          </strong>
                        </div>
                        {isAdminOrPrincipal && (
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.15rem 0.45rem', fontSize: '0.675rem' }}
                            onClick={() => handleOpenAssignModal(sec)}
                          >
                            <UserCheck size={11} /> Assign
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No registered classes yet. Click 'Generate All Classes' above to add all 24 classes instantly.
          </div>
        )}
      </div>

      {/* Subjects Roster */}
      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            <BookOpen size={16} color="var(--accent-emerald)" /> Curriculum Subjects ({subjects.length})
          </h3>
        </div>

        {subjects.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
            {subjects.map((sub) => (
              <div key={sub.id} style={{ padding: '0.75rem', background: 'var(--bg-card-hover)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>{sub.name}</strong>
                  <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>{sub.code}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class: {sub.className} • Teacher: {sub.teacher || 'Unassigned'}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            No subject allocations configured yet. Click 'Add Subject' to add curriculum subjects.
          </div>
        )}
      </div>

      {/* School Calendar Master */}
      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
            <CalendarIcon size={16} color="var(--accent-cyan)" /> School Calendar & Holidays
          </h3>
          {isAdminOrPrincipal && (
            <button className="btn btn-primary btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }} onClick={() => setIsCalendarModalOpen(true)}>
              <Plus size={12} /> Add Event
            </button>
          )}
        </div>

        {calendarEvents.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
            {calendarEvents.map((evt) => (
              <div
                key={evt.id}
                style={{
                  padding: '0.75rem',
                  background: 'var(--bg-card-hover)',
                  borderRadius: '10px',
                  borderLeft: evt.category === 'Gazetted Holiday' || evt.category === 'Vacation' ? '3px solid var(--accent-rose)' : evt.category === 'PTM' ? '3px solid var(--accent-cyan)' : '3px solid var(--accent-emerald)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{evt.title}</strong>
                  {isAdminOrPrincipal && (
                    <button
                      onClick={() => handleDeleteCalendarEvent(evt.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: 0 }}
                      title="Delete event"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>📅 {evt.date}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{evt.category}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            No academic calendar events or holidays scheduled.
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedClassForAssign && (
        <Modal
          isOpen={isAssignTeacherModalOpen}
          onClose={() => setIsAssignTeacherModalOpen(false)}
          title={`Assign Teacher (Class ${selectedClassForAssign.className} ${selectedClassForAssign.section})`}
        >
          <form onSubmit={handleSaveClassTeacherAssignment}>
            <div className="form-group">
              <label>Select Teacher</label>
              <select
                className="form-control"
                value={selectedTeacherName}
                onChange={(e) => setSelectedTeacherName(e.target.value)}
              >
                <option value="Unassigned">-- Unassigned --</option>
                {teachersList.map(t => (
                  <option key={t.id} value={t.name}>{t.name} ({t.subject || 'Faculty'})</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsAssignTeacherModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><UserCheck size={14} /> Save Assignment</button>
            </div>
          </form>
        </Modal>
      )}

      <Modal isOpen={isClassModalOpen} onClose={() => setIsClassModalOpen(false)} title="Create Class">
        <form onSubmit={handleCreateClass}>
          <div className="form-row">
            <div className="form-group">
              <label>Grade</label>
              <select className="form-control" value={classFormData.className} onChange={(e) => setClassFormData({ ...classFormData, className: e.target.value })}>
                {indianGrades.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Section</label>
              <select className="form-control" value={classFormData.section} onChange={(e) => setClassFormData({ ...classFormData, section: e.target.value })}>
                <option value="sec-A">sec-A</option>
                <option value="sec-B">sec-B</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Room Number</label>
            <input type="text" className="form-control" placeholder="Room 101" value={classFormData.roomNo} onChange={(e) => setClassFormData({ ...classFormData, roomNo: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsClassModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Class</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} title="Add Subject">
        <form onSubmit={handleCreateSubject}>
          <div className="form-row">
            <div className="form-group">
              <label>Subject Name</label>
              <input type="text" className="form-control" placeholder="Mathematics" value={subjectFormData.name} onChange={(e) => setSubjectFormData({ ...subjectFormData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Code</label>
              <input type="text" className="form-control" placeholder="MATH-10" value={subjectFormData.code} onChange={(e) => setSubjectFormData({ ...subjectFormData, code: e.target.value })} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Grade</label>
              <select className="form-control" value={subjectFormData.className} onChange={(e) => setSubjectFormData({ ...subjectFormData, className: e.target.value })}>
                {indianGrades.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Teacher</label>
              <select className="form-control" value={subjectFormData.teacher} onChange={(e) => setSubjectFormData({ ...subjectFormData, teacher: e.target.value })}>
                <option value="Unassigned">-- Unassigned --</option>
                {teachersList.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsSubjectModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Subject</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isCalendarModalOpen} onClose={() => setIsCalendarModalOpen(false)} title="Add Calendar Event">
        <form onSubmit={handleAddCalendarEvent}>
          <div className="form-group">
            <label>Event Title</label>
            <input type="text" className="form-control" placeholder="Independence Day" value={calendarFormData.title} onChange={(e) => setCalendarFormData({ ...calendarFormData, title: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input type="date" className="form-control" value={calendarFormData.date} onChange={(e) => setCalendarFormData({ ...calendarFormData, date: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={calendarFormData.category} onChange={(e) => setCalendarFormData({ ...calendarFormData, category: e.target.value })}>
                <option value="Gazetted Holiday">Gazetted Holiday</option>
                <option value="PTM">PTM</option>
                <option value="Examination">Examination</option>
                <option value="Vacation">Vacation</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsCalendarModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Event</button>
          </div>
        </form>
      </Modal>

      {/* Class-Specific Student Importer Modal */}
      <ClassStudentImporterModal
        isOpen={isImporterOpen}
        onClose={() => setIsImporterOpen(false)}
        initialClass={targetImportClass}
        initialSection={targetImportSection}
        onImportSuccess={fetchData}
      />
    </div>
  );
}
