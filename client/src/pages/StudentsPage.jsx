import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Filter, Trash2, Edit3, FileSpreadsheet, Download, Upload, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ClassStudentImporterModal from '../components/ClassStudentImporterModal';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { downloadSampleTemplate, parseCSVText } from '../utils/csvHelper';

export default function StudentsPage({ globalSearch }) {
  const { user } = useAuth();
  const isTeacher = user?.role === 'TEACHER';
  const isAdmin = user?.role === 'ADMIN';
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';
  const isEditable = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL' || user?.role === 'TEACHER';


  // Teacher assigned class parsing
  const teacherAssignedClass = user?.assignedClass || '10th sec-A';
  const assignedParts = teacherAssignedClass.split(' ');
  const teacherGrade = assignedParts[0] || '10th';
  const teacherSec = assignedParts[1] || 'sec-A';

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterClass, setFilterClass] = useState(isTeacher ? teacherGrade : '');
  const [filterSection, setFilterSection] = useState(isTeacher ? (teacherSec.replace(/^sec-?/i, '') || 'A') : '');
  const [searchTerm, setSearchTerm] = useState('');

  // Single Student Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    className: isTeacher ? teacherGrade : '10th',
    section: isTeacher ? teacherSec : 'A',
    dob: '2015-01-01',
    gender: 'Male',
    parentName: '',
    parentPhone: '',
    address: '',
    email: '',
    bloodGroup: 'O+'
  });
  const [errorMsg, setErrorMsg] = useState('');

  // Bulk Import Sheet Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isClassImporterOpen, setIsClassImporterOpen] = useState(false);
  const [parsedSheetData, setParsedSheetData] = useState([]);
  const [importFileName, setImportFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const fetchStudents = async () => {
    try {
      let query = '?';
      if (filterClass) query += `className=${encodeURIComponent(filterClass)}&`;
      if (filterSection) query += `section=${filterSection}&`;
      const searchVal = searchTerm || globalSearch;
      if (searchVal) query += `search=${encodeURIComponent(searchVal)}`;

      const res = await apiRequest(`/students${query}`);
      setStudents(res.students || []);
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isTeacher) {
      setFilterClass(teacherGrade);
      setFilterSection(teacherSec.replace(/^sec-?/i, '') || 'A');
    }
    fetchStudents();
  }, [filterClass, filterSection, searchTerm, globalSearch, isTeacher]);

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setFormData({
      name: '',
      rollNo: (101 + students.length).toString(),
      className: isTeacher ? teacherGrade : '10th',
      section: isTeacher ? teacherSec : 'A',
      dob: '2015-05-15',
      gender: 'Male',
      parentName: '',
      parentPhone: '+91 9876543210',
      address: '',
      email: '',
      bloodGroup: 'O+'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      rollNo: student.rollNo,
      className: student.className,
      section: student.section,
      dob: student.dob || '2015-01-01',
      gender: student.gender || 'Male',
      parentName: student.parentName || '',
      parentPhone: student.parentPhone || '',
      address: student.address || '',
      email: student.email || '',
      bloodGroup: student.bloodGroup || 'O+'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      if (editingStudent) {
        await apiRequest(`/students/${editingStudent.id}`, 'PUT', formData);
      } else {
        await apiRequest('/students', 'POST', formData);
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save student.');
    }
  };

  const handleDeleteStudent = async (student) => {
    if (!window.confirm(`Delete student ${student.name}?`)) return;
    try {
      await apiRequest(`/students/${student.id}`, 'DELETE');
      fetchStudents();
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  // Handle Sheet File Selection
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      const parsed = parseCSVText(text);
      setParsedSheetData(parsed);
    };
    reader.readAsText(file);
  };

  // Submit Bulk Sheet Upload
  const handleProcessBulkUpload = async () => {
    if (parsedSheetData.length === 0) return;
    setImporting(true);
    setImportStatus(null);

    try {
      const res = await apiRequest('/students/bulk-upload', 'POST', { students: parsedSheetData });
      setImportStatus({
        success: true,
        message: res.message,
        added: res.successCount,
        skipped: res.skippedCount
      });
      fetchStudents();
    } catch (err) {
      setImportStatus({
        success: false,
        message: err.message || 'Authentication required. Please log in again.'
      });
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      header: 'Roll No',
      accessor: 'rollNo',
      render: (val) => <strong style={{ color: 'var(--accent-primary)' }}>#{val}</strong>
    },
    {
      header: 'Student Name',
      accessor: 'name',
      render: (val, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--grad-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
            {val.charAt(0)}
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{val}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.email}</div>
          </div>
        </div>
      )
    },
    {
      header: 'Grade / Class',
      accessor: 'className',
      render: (val, row) => <span className="badge badge-info">{val} - {row.section}</span>
    },
    { header: 'Date of Birth', accessor: 'dob' },
    { header: 'Parent / Guardian', accessor: 'parentName' },
    { header: 'Contact Phone', accessor: 'parentPhone' },
    {
      header: 'Status',
      accessor: 'status',
      render: (val) => <span className="badge badge-success">{val || 'Active'}</span>
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Students</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
            {isTeacher ? `Class Roster for Class ${teacherGrade} (${teacherSec})` : 'Student profiles (LKG to 10th), parent contacts, and class rosters'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {isEditable && (
            <button className="btn btn-secondary btn-sm" onClick={() => setIsClassImporterOpen(true)}>
              <FileSpreadsheet size={14} color="var(--accent-emerald)" /> Class Roster Importer
            </button>
          )}

          {isEditable && (
            <button className="btn btn-primary btn-sm" onClick={handleOpenAddModal}>
              <Plus size={14} /> Add Student
            </button>
          )}
        </div>
      </div>

      {isTeacher && (
        <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(6,182,212,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)', fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <ShieldCheck size={16} /> Class Teacher Restricted Mode: <strong>Class {teacherGrade} ({teacherSec})</strong>
        </div>
      )}


      {/* Filter & Search Bar */}
      <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search student name, roll number, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Filter size={16} color="var(--text-muted)" />
            <select
              className="form-control"
              style={{ width: '140px' }}
              value={filterClass}
              disabled={isTeacher}
              onChange={(e) => setFilterClass(e.target.value)}
            >
              <option value="">All Grades</option>
              {indianGrades.map(g => (
                <option key={g} value={g}>{g} Grade</option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: '120px' }}
              value={filterSection}
              disabled={isTeacher}
              onChange={(e) => setFilterSection(e.target.value)}
            >
              <option value="">All Sec</option>
              <option value="A">Sec A</option>
              <option value="B">Sec B</option>
            </select>
          </div>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <DataTable
          columns={columns}
          data={students}
          onEdit={isEditable ? handleOpenEditModal : null}
          onDelete={isAdminOrPrincipal ? handleDeleteStudent : null}
          emptyMessage={`No student records in Class ${filterClass || '10th'} ${filterSection || 'sec-A'}.`}
        />
      </div>

      {/* Modal: Single Student Creation */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStudent ? 'Edit Student Profile' : 'Add New Student'}
      >
        {errorMsg && (
          <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSaveStudent}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Student Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Aarav Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Roll Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="101"
                value={formData.rollNo}
                onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Class Grade (LKG - 10th)</label>
              <select
                className="form-control"
                value={formData.className}
                disabled={isTeacher}
                onChange={(e) => setFormData({ ...formData, className: e.target.value })}
              >
                {indianGrades.map(g => (
                  <option key={g} value={g}>{g} Grade</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Section</label>
              <select
                className="form-control"
                value={formData.section}
                disabled={isTeacher}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
              >
                <option value="sec-A">Section A</option>
                <option value="sec-B">Section B</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                className="form-control"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Gender</label>
              <select
                className="form-control"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Parent Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Rajesh Sharma"
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Parent Contact Phone</label>
              <input
                type="text"
                className="form-control"
                placeholder="+91 9876543210"
                value={formData.parentPhone}
                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Residential Address</label>
            <input
              type="text"
              className="form-control"
              placeholder="Block A, Connaught Place, New Delhi"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingStudent ? 'Update Record' : 'Save Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Bulk Document Sheet Import */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Batch Import Students via Document Sheet (.csv)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-card-hover)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={18} color="var(--accent-emerald)" /> Step 1: Download Standard Sheet Template
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Download our pre-formatted spreadsheet template containing sample records from LKG to 10th grade. Fill in your student roster and upload below.
            </p>
            <button className="btn btn-secondary btn-sm" onClick={downloadSampleTemplate}>
              <Download size={14} /> Download Sample Template (.csv)
            </button>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-card-hover)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Upload size={18} color="var(--accent-cyan)" /> Step 2: Upload Filled Document Sheet
            </div>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="form-control"
              style={{ cursor: 'pointer' }}
            />
            {importFileName && (
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 600, marginTop: '0.5rem' }}>
                📄 Selected: {importFileName} ({parsedSheetData.length} records parsed)
              </div>
            )}
          </div>

          {parsedSheetData.length > 0 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Sheet Preview ({parsedSheetData.length} Rows)</span>
                <span className="badge badge-info">LKG - 10th Grade Data</span>
              </div>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Name</th>
                      <th>Class</th>
                      <th>Parent Name</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedSheetData.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>#{row.rollNo}</td>
                        <td>{row.name}</td>
                        <td><span className="badge badge-info">{row.className}-{row.section || 'A'}</span></td>
                        <td>{row.parentName || 'N/A'}</td>
                        <td>{row.parentPhone || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {importStatus && (
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '8px',
                background: importStatus.success ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
                border: `1px solid ${importStatus.success ? '#10b981' : '#f43f5e'}`,
                color: importStatus.success ? '#10b981' : '#f43f5e',
                fontSize: '0.875rem'
              }}
            >
              {importStatus.success ? <CheckCircle size={16} style={{ display: 'inline', marginRight: '0.35rem' }} /> : <AlertCircle size={16} style={{ display: 'inline', marginRight: '0.35rem' }} />}
              {importStatus.message}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={() => setIsImportModalOpen(false)}>
              Close
            </button>
            <button
              className="btn btn-primary"
              disabled={parsedSheetData.length === 0 || importing}
              onClick={handleProcessBulkUpload}
            >
              <Upload size={16} />
              <span>{importing ? 'Processing Sheet...' : `Upload ${parsedSheetData.length} Students`}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Class-Specific Roster Importer Modal */}
      <ClassStudentImporterModal
        isOpen={isClassImporterOpen}
        onClose={() => setIsClassImporterOpen(false)}
        initialClass={filterClass || teacherGrade || '10th'}
        initialSection={filterSection || teacherSec || 'sec-A'}
        onImportSuccess={fetchStudents}
      />
    </div>
  );
}
