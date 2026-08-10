import React from 'react';
import { Printer, Download, Award } from 'lucide-react';
import Modal from './Modal';

export default function ReportCardModal({ isOpen, onClose, reportData }) {
  if (!reportData) return null;

  const { student, subjects, summary, issueDate } = reportData;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Academic Performance & Report Card">
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginBottom: '1rem' }}>
        <button className="btn btn-primary btn-sm" onClick={handlePrint}>
          <Printer size={14} /> Print Report Card
        </button>
      </div>

      <div className="printable-card" id="printable-report">
        <div style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.75rem', fontWeight: 800, color: '#6366f1', textAlign: 'center', marginBottom: '0.25rem' }}>
          Official Academic Transcript
        </div>
        <div className="school-header-title">SPRINGFIELD ACADEMY</div>
        <div className="school-header-sub">Center of Academic Excellence & Science Research • Est. 1994</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Student Name</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{student.name}</div>
            <div style={{ fontSize: '0.85rem', color: '#475569' }}>Class: {student.className}-{student.section}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Roll Number</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#6366f1' }}>#{student.rollNo}</div>
            <div style={{ fontSize: '0.85rem', color: '#475569' }}>Parent: {student.parentName}</div>
          </div>
        </div>

        {/* Marks Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#0f172a', color: '#ffffff' }}>
              <th style={{ padding: '0.65rem 1rem', textAlign: 'left' }}>Subject</th>
              <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Marks Obtained</th>
              <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Max Marks</th>
              <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Percentage</th>
              <th style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>Grade</th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((sub, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '0.65rem 1rem', fontWeight: 600, color: '#1e293b' }}>{sub.subject}</td>
                <td style={{ padding: '0.65rem 1rem', textAlign: 'center', fontWeight: 700 }}>{sub.marksObtained}</td>
                <td style={{ padding: '0.65rem 1rem', textAlign: 'center', color: '#64748b' }}>{sub.maxMarks}</td>
                <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>{sub.percentage}%</td>
                <td style={{ padding: '0.65rem 1rem', textAlign: 'center' }}>
                  <span style={{ padding: '0.2rem 0.6rem', borderRadius: '12px', background: sub.grade.includes('A') ? '#dcfce7' : '#fef3c7', color: sub.grade.includes('A') ? '#166534' : '#92400e', fontWeight: 800 }}>
                    {sub.grade}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary Footer */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', background: '#f1f5f9', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Total Obtained</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{summary.totalObtained} / {summary.totalMax}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Overall Score</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#6366f1' }}>{summary.overallPercentage}%</div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Final Grade</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10b981' }}>{summary.grade} ({summary.gpa} GPA)</div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Attendance</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0284c7' }}>{summary.attendancePercentage}%</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px dashed #cbd5e1', fontSize: '0.8rem', color: '#64748b' }}>
          <div>Issued Date: {issueDate}</div>
          <div>Authorized Signature: ______________________</div>
        </div>
      </div>
    </Modal>
  );
}
