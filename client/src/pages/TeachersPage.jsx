import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Filter, Trash2, Edit3, FileSpreadsheet, Download, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { downloadTeacherSampleTemplate, parseTeacherCSVText } from '../utils/csvHelper';

export default function TeachersPage() {
  const { user } = useAuth();
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSubject, setFilterSubject] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Add / Edit Teacher Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Mathematics',
    qualification: 'M.Sc. Mathematics',
    experienceYears: '5',
    salary: '50000'
  });
  const [errorMsg, setErrorMsg] = useState('');

  // Bulk Import Sheet Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [parsedSheetData, setParsedSheetData] = useState([]);
  const [importFileName, setImportFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);

  const fetchTeachers = async () => {
    try {
      let query = '?';
      if (filterSubject) query += `subject=${encodeURIComponent(filterSubject)}&`;
      if (searchTerm) query += `search=${encodeURIComponent(searchTerm)}`;

      const res = await apiRequest(`/teachers${query}`);
      setTeachers(res.teachers || []);
    } catch (err) {
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, [filterSubject, searchTerm]);

  const handleOpenAddModal = () => {
    setEditingTeacher(null);
    setFormData({
      name: '',
      email: '',
      phone: '+91 9876543210',
      subject: 'Mathematics',
      qualification: 'M.Sc. / B.Ed',
      experienceYears: '5',
      salary: '50000'
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone || '',
      subject: teacher.subject || 'Mathematics',
      qualification: teacher.qualification || '',
      experienceYears: String(teacher.experienceYears || '5'),
      salary: String(teacher.salary || '50000')
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      if (editingTeacher) {
        await apiRequest(`/teachers/${editingTeacher.id}`, 'PUT', formData);
      } else {
        await apiRequest('/teachers', 'POST', formData);
      }
      setIsModalOpen(false);
      fetchTeachers();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save teacher record.');
    }
  };

  const handleDeleteTeacher = async (teacher) => {
    if (!window.confirm(`Are you sure you want to delete teacher ${teacher.name}?`)) return;

    try {
      await apiRequest(`/teachers/${teacher.id}`, 'DELETE');
      fetchTeachers();
    } catch (err) {
      alert(err.message || 'Failed to delete teacher record.');
    }
  };

  // Handle Sheet Selection
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    setImportStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      const parsed = parseTeacherCSVText(text);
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
      const res = await apiRequest('/teachers/bulk-upload', 'POST', { teachers: parsedSheetData });
      setImportStatus({
        success: true,
        message: res.message,
        added: res.successCount,
        skipped: res.skippedCount
      });
      fetchTeachers();
    } catch (err) {
      setImportStatus({
        success: false,
        message: err.message || 'Bulk teacher upload failed. Please verify credentials.'
      });
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      header: 'Teacher ID',
      accessor: 'teacherId',
      render: (val) => <strong style={{ color: 'var(--accent-primary)' }}>#{val || 'TCH'}</strong>
    },
    {
      header: 'Faculty Name',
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
      header: 'Subject Specialization',
      accessor: 'subject',
      render: (val) => <span className="badge badge-warning">{val}</span>
    },
    { header: 'Qualification', accessor: 'qualification' },
    {
      header: 'Experience',
      accessor: 'experienceYears',
      render: (val) => <span>{val} Years</span>
    },
    {
      header: 'Monthly Salary',
      accessor: 'salary',
      render: (val) => <strong>₹{Number(val || 50000).toLocaleString('en-IN')}</strong>
    },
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
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Teachers</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Faculty roster, qualifications, and subject specializations</p>
        </div>

        {isAdminOrPrincipal && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setIsImportModalOpen(true)}>
              <FileSpreadsheet size={14} color="var(--accent-emerald)" /> Import CSV
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleOpenAddModal}>
              <Plus size={14} /> Add Teacher
            </button>
          </div>
        )}
      </div>


      {/* Filter & Search Bar */}
      <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.25rem' }}
              placeholder="Search by teacher name, subject, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Filter size={16} color="var(--text-muted)" />
            <select
              className="form-control"
              style={{ width: '160px' }}
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
            >
              <option value="">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="Social Studies">Social Studies</option>
              <option value="Computer Science">Computer Science</option>
            </select>
          </div>
        </div>
      </div>

      {/* Teachers Data Table with Edit and Delete Action Handlers */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <DataTable
          columns={columns}
          data={teachers}
          onEdit={isAdminOrPrincipal ? handleOpenEditModal : null}
          onDelete={isAdminOrPrincipal ? handleDeleteTeacher : null}
          emptyMessage="No teacher profiles in database. Click 'Import via Sheet' or 'Add New Teacher' to populate data."
        />
      </div>

      {/* Modal: Single Teacher Add / Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTeacher ? 'Edit Teacher Profile' : 'Add New Faculty Member'}
      >
        {errorMsg && (
          <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1rem' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSaveTeacher}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Dr. Rajesh Kumar"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="rajesh.k@school.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Phone Contact</label>
              <input
                type="text"
                className="form-control"
                placeholder="+91 9876543210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Primary Subject</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Mathematics"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Academic Qualification</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ph.D. / M.Sc. / B.Ed"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Experience (Years)</label>
              <input
                type="number"
                className="form-control"
                value={formData.experienceYears}
                onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Monthly Salary (INR)</label>
              <input
                type="number"
                className="form-control"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingTeacher ? 'Update Teacher' : 'Save Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Bulk Teacher Sheet Import */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Batch Import Teachers via Document Sheet (.csv)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Step 1: Download Sample Template */}
          <div style={{ padding: '1rem', background: 'var(--bg-card-hover)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={18} color="var(--accent-emerald)" /> Step 1: Download Teacher Sheet Template
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Download our standard CSV spreadsheet template containing sample teacher profiles with subjects, qualifications, and salaries.
            </p>
            <button className="btn btn-secondary btn-sm" onClick={downloadTeacherSampleTemplate}>
              <Download size={14} /> Download Teacher Template (.csv)
            </button>
          </div>

          {/* Step 2: Upload Sheet File */}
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

          {/* Step 3: Live Preview Table */}
          {parsedSheetData.length > 0 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Teacher Sheet Preview ({parsedSheetData.length} Rows)</span>
                <span className="badge badge-info">Faculty Import Roster</span>
              </div>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Subject</th>
                      <th>Qualification</th>
                      <th>Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedSheetData.map((row, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>#{row.teacherId || `TCH${101+idx}`}</td>
                        <td>{row.name}</td>
                        <td><span className="badge badge-warning">{row.subject || 'General'}</span></td>
                        <td>{row.qualification || 'B.Ed'}</td>
                        <td style={{ fontWeight: 600 }}>₹{Number(row.salary || 50000).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Import Status Alert */}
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

          {/* Submit Button */}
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
              <span>{importing ? 'Processing Sheet...' : `Upload ${parsedSheetData.length} Teachers`}</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
