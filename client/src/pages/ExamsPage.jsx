import React, { useState, useEffect } from 'react';
import { GraduationCap, Plus, FileText, CheckCircle, Save, Award } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ReportCardModal from '../components/ReportCardModal';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ExamsPage() {
  const { user } = useAuth();
  const isTeacherOrAdmin = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL' || user?.role === 'TEACHER';
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [editingExam, setEditingExam] = useState(null);
  const [students, setStudents] = useState([]);
  const [marksState, setMarksState] = useState({});

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isMarkModalOpen, setIsMarkModalOpen] = useState(false);
  const [reportCardData, setReportCardData] = useState(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [examFormData, setExamFormData] = useState({
    title: '',
    className: '10th',
    examDate: new Date().toISOString().split('T')[0],
    maxMarks: '100',
    status: 'Upcoming'
  });

  const fetchExams = async () => {
    try {
      const res = await apiRequest('/exams');
      setExams(res.exams || []);
      if (res.exams?.length > 0 && !selectedExam) {
        setSelectedExam(res.exams[0]);
      }
    } catch (err) {
      console.error('Failed to load exams:', err);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleOpenAddExamModal = () => {
    setEditingExam(null);
    setExamFormData({
      title: 'Term Mid-Term Assessment',
      className: '10th',
      examDate: new Date().toISOString().split('T')[0],
      maxMarks: '100',
      status: 'Upcoming'
    });
    setIsExamModalOpen(true);
  };

  const handleOpenEditExamModal = (exam) => {
    setEditingExam(exam);
    setExamFormData({
      title: exam.title,
      className: exam.className,
      examDate: exam.examDate,
      maxMarks: String(exam.maxMarks || 100),
      status: exam.status || 'Upcoming'
    });
    setIsExamModalOpen(true);
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();
    try {
      if (editingExam) {
        await apiRequest(`/exams/${editingExam.id}`, 'PUT', examFormData);
      } else {
        await apiRequest('/exams', 'POST', examFormData);
      }
      setIsExamModalOpen(false);
      fetchExams();
    } catch (err) {
      alert(err.message || 'Failed to save examination schedule');
    }
  };

  const handleDeleteExam = async (exam) => {
    if (!window.confirm(`Are you sure you want to delete exam "${exam.title}"?`)) return;

    try {
      await apiRequest(`/exams/${exam.id}`, 'DELETE');
      fetchExams();
    } catch (err) {
      alert(err.message || 'Failed to delete exam record');
    }
  };

  const handleOpenMarksEntry = async (exam) => {
    setSelectedExam(exam);
    try {
      const stdRes = await apiRequest(`/students?className=${encodeURIComponent(exam.className)}`);
      const list = stdRes.students || [];
      setStudents(list);

      const marksRes = await apiRequest(`/exams/marks?examId=${exam.id}`);
      const existingMarks = marksRes.marks || [];

      const initialMap = {};
      list.forEach(s => {
        const m = existingMarks.find(x => String(x.rollNo) === String(s.rollNo) && x.subject === 'Mathematics');
        initialMap[s.rollNo] = m ? m.marksObtained : 85;
      });
      setMarksState(initialMap);
      setIsMarkModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to prepare mark entry grid');
    }
  };

  const handleSaveMarks = async (e) => {
    e.preventDefault();
    try {
      const entries = students.map(s => ({
        studentId: s.id,
        rollNo: s.rollNo,
        studentName: s.name,
        subject: 'Mathematics',
        marksObtained: Number(marksState[s.rollNo] || 0),
        maxMarks: Number(selectedExam?.maxMarks || 100)
      }));

      await apiRequest('/exams/marks', 'POST', {
        examId: selectedExam.id,
        markEntries: entries
      });

      setIsMarkModalOpen(false);
      alert('Marks saved successfully!');
    } catch (err) {
      alert(err.message || 'Failed to save marks.');
    }
  };

  const examColumns = [
    { header: 'Exam Title', accessor: 'title', render: (val) => <strong>{val}</strong> },
    { header: 'Target Grade', accessor: 'className', render: (val) => <span className="badge badge-info">{val} Grade</span> },
    { header: 'Exam Date', accessor: 'examDate' },
    { header: 'Max Marks', accessor: 'maxMarks' },
    {
      header: 'Status',
      accessor: 'status',
      render: (val) => <span className={`badge ${val === 'Completed' ? 'badge-success' : 'badge-warning'}`}>{val}</span>
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Exams</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Examination schedules, grade subjects, and mark entry</p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isTeacherOrAdmin && (
            <button className="btn btn-primary btn-sm" onClick={handleOpenAddExamModal}>
              <Plus size={14} /> Schedule Exam
            </button>
          )}
        </div>
      </div>


      {/* Exam Table with View, Edit, and Delete Controls */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="panel-title">
            <GraduationCap size={20} color="var(--accent-primary)" /> Academic Examinations
          </h3>
        </div>
        <DataTable
          columns={examColumns}
          data={exams}
          onView={isTeacherOrAdmin ? handleOpenMarksEntry : null}
          onEdit={isTeacherOrAdmin ? handleOpenEditExamModal : null}
          onDelete={isAdminOrPrincipal ? handleDeleteExam : null}
          emptyMessage="No scheduled examinations. Click 'Schedule New Exam' to add an exam."
        />
      </div>

      {/* Modal: Schedule or Edit Exam */}
      <Modal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        title={editingExam ? 'Edit Scheduled Examination' : 'Schedule New Examination'}
      >
        <form onSubmit={handleSaveExam}>
          <div className="form-group">
            <label>Exam Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Mid-Term Assessment"
              value={examFormData.title}
              onChange={(e) => setExamFormData({ ...examFormData, title: e.target.value })}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Target Grade</label>
              <select
                className="form-control"
                value={examFormData.className}
                onChange={(e) => setExamFormData({ ...examFormData, className: e.target.value })}
              >
                {indianGrades.map(g => <option key={g} value={g}>{g} Grade</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Exam Date</label>
              <input
                type="date"
                className="form-control"
                value={examFormData.examDate}
                onChange={(e) => setExamFormData({ ...examFormData, examDate: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Max Marks</label>
              <input
                type="number"
                className="form-control"
                value={examFormData.maxMarks}
                onChange={(e) => setExamFormData({ ...examFormData, maxMarks: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                className="form-control"
                value={examFormData.status}
                onChange={(e) => setExamFormData({ ...examFormData, status: e.target.value })}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsExamModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingExam ? 'Update Exam' : 'Create Exam'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Enter Exam Marks */}
      <Modal isOpen={isMarkModalOpen} onClose={() => setIsMarkModalOpen(false)} title={`Enter Marks: ${selectedExam?.title}`}>
        <form onSubmit={handleSaveMarks}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Enter subject marks for Class {selectedExam?.className} students (Max Marks: {selectedExam?.maxMarks})
          </p>

          <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
            {students.length > 0 ? (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student Name</th>
                    <th>Marks Obtained</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700 }}>#{s.rollNo}</td>
                      <td>{s.name}</td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          style={{ width: '100px' }}
                          max={selectedExam?.maxMarks || 100}
                          min={0}
                          value={marksState[s.rollNo] || ''}
                          onChange={(e) => setMarksState({ ...marksState, [s.rollNo]: e.target.value })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No students enrolled in Class {selectedExam?.className}.</p>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsMarkModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary"><Save size={14} /> Save Marks</button>
          </div>
        </form>
      </Modal>

      <ReportCardModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        reportData={reportCardData}
      />
    </div>
  );
}
