import React, { useState } from 'react';
import { Upload, FileSpreadsheet, Download, CheckCircle, AlertTriangle, Users, Trash2, ArrowRight } from 'lucide-react';
import Modal from './Modal';
import { apiRequest } from '../services/api';

export default function ClassStudentImporterModal({ isOpen, onClose, initialClass = '10th', initialSection = 'sec-A', onImportSuccess }) {
  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [selectedClass, setSelectedClass] = useState(initialClass);
  const [selectedSection, setSelectedSection] = useState(initialSection);

  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedClass(initialClass || '10th');
      setSelectedSection(initialSection || 'sec-A');
      setParsedRows([]);
      setFileName('');
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen, initialClass, initialSection]);

  // Generate downloadable sample CSV specifically for selected Class & Section
  const handleDownloadSampleCSV = () => {
    const csvContent =
      `Roll No,Student Name,Parent Name,Parent Phone,Date of Birth,Gender,Blood Group\n` +
      `101,Aarav Patel,Sunil Patel,+91 98765 43210,2012-05-15,Male,O+\n` +
      `102,Diya Sharma,Rajesh Sharma,+91 98765 43211,2012-08-20,Female,A+\n` +
      `103,Rohan Verma,Suresh Verma,+91 98765 43212,2012-02-10,Male,B+\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${selectedClass}_${selectedSection}_students_sample.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Text / File Parser Helper
  const parseCSVText = (text) => {
    const lines = text.split(/\r\n|\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length <= 1) {
      setErrorMsg('CSV file is empty or missing data rows.');
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim());
      if (cols.length < 2) continue;

      let rollNo = '';
      let studentName = '';
      let parentName = '';
      let parentPhone = '';
      let dob = '';
      let gender = '';
      let bloodGroup = '';

      headers.forEach((h, idx) => {
        const val = cols[idx] || '';
        if (h.includes('roll')) rollNo = val;
        else if (h.includes('student') || h.includes('name')) {
          if (!studentName) studentName = val;
        }
        else if (h.includes('parent') || h.includes('father')) parentName = val;
        else if (h.includes('phone') || h.includes('mobile')) parentPhone = val;
        else if (h.includes('dob') || h.includes('birth')) dob = val;
        else if (h.includes('gender')) gender = val;
        else if (h.includes('blood')) bloodGroup = val;
      });

      // Fallback position-based indexing if headers were missing
      if (!rollNo) rollNo = cols[0] || '';
      if (!studentName) studentName = cols[1] || '';
      if (!parentName) parentName = cols[2] || 'N/A';
      if (!parentPhone) parentPhone = cols[3] || '+91 98765 43210';
      if (!dob) dob = cols[4] || '2015-05-15';

      if (rollNo && studentName) {
        rows.push({
          rollNo,
          name: studentName,
          parentName: parentName || 'N/A',
          parentPhone: parentPhone || '+91 98765 43210',
          dob: dob || '2015-05-15',
          gender: gender || 'Male',
          bloodGroup: bloodGroup || 'O+',
          className: selectedClass,
          section: selectedSection
        });
      }
    }

    if (rows.length === 0) {
      setErrorMsg('Could not parse valid student records from CSV file.');
    } else {
      setParsedRows(rows);
      setErrorMsg('');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setErrorMsg('');

    const reader = new FileReader();
    reader.onload = (event) => {
      parseCSVText(event.target.result);
    };
    reader.readAsText(file);
  };

  const handleRemoveRow = (index) => {
    setParsedRows(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleCommitImport = async () => {
    if (parsedRows.length === 0) {
      alert('No student records to import.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    // Ensure all parsed rows carry the chosen target Class & Section
    const finalPayload = parsedRows.map(r => ({
      ...r,
      className: selectedClass,
      section: selectedSection
    }));

    try {
      const res = await apiRequest('/students/bulk-upload', 'POST', { students: finalPayload });
      setSuccessMsg(`🎉 ${res.message}`);
      setParsedRows([]);
      setFileName('');
      if (onImportSuccess) onImportSuccess();
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to import student roster for this class.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Class Roster Importer — Class ${selectedClass} (${selectedSection})`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Class & Section Target Selector Bar */}
        <div style={{ background: 'var(--bg-card-hover)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={18} color="var(--accent-primary)" /> Select Target Class & Section:
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Students will be imported directly into this class roster</div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              className="form-control"
              style={{ width: 'auto', fontWeight: 700 }}
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {indianGrades.map(g => (
                <option key={g} value={g}>Class {g}</option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', fontWeight: 700 }}
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              <option value="sec-A">Section A</option>
              <option value="sec-B">Section B</option>
            </select>
          </div>
        </div>

        {/* Download CSV Sample Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(99,102,241,0.08)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px dashed var(--accent-primary)' }}>
          <div style={{ fontSize: '0.825rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <FileSpreadsheet size={16} color="var(--accent-cyan)" />
            <span>Download CSV Template pre-formatted for <strong>Class {selectedClass} {selectedSection}</strong></span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleDownloadSampleCSV}>
            <Download size={13} /> Sample CSV
          </button>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
            <AlertTriangle size={15} inline /> {errorMsg}
          </div>
        )}

        {successMsg && (
          <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid var(--accent-emerald)', color: '#10b981', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700 }}>
            {successMsg}
          </div>
        )}

        {/* Upload Zone */}
        {parsedRows.length === 0 ? (
          <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border-color)', borderRadius: '14px', padding: '2.25rem 1rem', cursor: 'pointer', background: 'var(--bg-card-hover)', transition: 'all 0.2s' }}>
            <Upload size={36} color="var(--accent-primary)" style={{ marginBottom: '0.5rem' }} />
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)' }}>
              Click or Drag CSV Roster File Here
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Upload `.csv` file containing students for Class {selectedClass} ({selectedSection})
            </div>
            <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
        ) : (
          /* CSV Roster Preview Table */
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                📋 Roster Preview ({parsedRows.length} students parsed for Class {selectedClass} {selectedSection})
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setParsedRows([])}>
                Upload Different File
              </button>
            </div>

            <div style={{ maxHeight: '240px', overflowY: 'auto', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                <thead style={{ background: 'var(--bg-card-hover)', color: 'var(--text-muted)', textAlign: 'left', sticky: 'top' }}>
                  <tr>
                    <th style={{ padding: '0.55rem' }}>Roll #</th>
                    <th style={{ padding: '0.55rem' }}>Student Name</th>
                    <th style={{ padding: '0.55rem' }}>Parent Name</th>
                    <th style={{ padding: '0.55rem' }}>Parent Phone</th>
                    <th style={{ padding: '0.55rem' }}>DOB</th>
                    <th style={{ padding: '0.55rem', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.5rem', fontWeight: 800, color: 'var(--accent-primary)' }}>#{r.rollNo}</td>
                      <td style={{ padding: '0.5rem', fontWeight: 700 }}>{r.name}</td>
                      <td style={{ padding: '0.5rem' }}>{r.parentName}</td>
                      <td style={{ padding: '0.5rem' }}>{r.parentPhone}</td>
                      <td style={{ padding: '0.5rem' }}>{r.dob}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                        <button onClick={() => handleRemoveRow(i)} style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer' }} title="Remove Row">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setParsedRows([])}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCommitImport} disabled={loading}>
                <CheckCircle size={14} /> Commit Class {selectedClass} Roster Import ({parsedRows.length} Students)
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
