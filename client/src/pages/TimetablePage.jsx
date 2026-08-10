import React, { useState, useEffect } from 'react';
import { Clock, Filter, Plus, Edit3, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

export default function TimetablePage() {
  const { user } = useAuth();
  const isTeacherOrAdmin = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL' || user?.role === 'TEACHER';
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const [selectedClass, setSelectedClass] = useState('10th');
  const [selectedSection, setSelectedSection] = useState('sec-A');
  const [timetable, setTimetable] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [1, 2, 3, 4, 5];

  const [formData, setFormData] = useState({
    className: '10th',
    section: 'sec-A',
    day: 'Monday',
    period: 1,
    time: '08:30 AM - 09:20 AM',
    subject: 'Mathematics',
    teacher: 'Sarah Jenkins',
    room: 'Room 301'
  });

  const fetchTimetable = async () => {
    try {
      const res = await apiRequest(`/academic/timetable?className=${encodeURIComponent(selectedClass)}&section=${encodeURIComponent(selectedSection)}`);
      setTimetable(res.timetable || []);
    } catch (err) {
      console.error('Failed to load timetable:', err);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [selectedClass, selectedSection]);

  const handleOpenAddSlotModal = () => {
    setEditingSlot(null);
    setFormData({
      className: selectedClass,
      section: selectedSection,
      day: 'Monday',
      period: 1,
      time: '08:30 AM - 09:20 AM',
      subject: 'Mathematics',
      teacher: 'Faculty Teacher',
      room: `Room ${selectedClass}-${selectedSection}`
    });
    setIsModalOpen(true);
  };

  const handleOpenEditSlotModal = (slot) => {
    setEditingSlot(slot);
    setFormData({
      className: slot.className || selectedClass,
      section: slot.section || selectedSection,
      day: slot.day,
      period: slot.period,
      time: slot.time || '08:30 AM - 09:20 AM',
      subject: slot.subject,
      teacher: slot.teacher || '',
      room: slot.room || ''
    });
    setIsModalOpen(true);
  };

  const handleSaveSlot = async (e) => {
    e.preventDefault();
    try {
      if (editingSlot) {
        await apiRequest(`/academic/timetable/${editingSlot.id}`, 'PUT', {
          ...formData,
          className: selectedClass,
          section: selectedSection
        });
      } else {
        await apiRequest('/academic/timetable', 'POST', {
          ...formData,
          className: selectedClass,
          section: selectedSection
        });
      }
      setIsModalOpen(false);
      fetchTimetable();
    } catch (err) {
      alert(err.message || 'Failed to save timetable slot');
    }
  };

  const handleDeleteSlot = async (slot) => {
    if (!window.confirm(`Are you sure you want to delete the ${slot.subject} period slot on ${slot.day}?`)) return;

    try {
      await apiRequest(`/academic/timetable/${slot.id}`, 'DELETE');
      fetchTimetable();
    } catch (err) {
      alert(err.message || 'Failed to delete timetable slot');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Dynamic Class Schedule & Timetable</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Weekly lecture grid per grade (LKG - 10th), period assignments, edit/delete controls, and classroom locations</p>
        </div>

        {isTeacherOrAdmin && (
          <button className="btn btn-primary" onClick={handleOpenAddSlotModal}>
            <Plus size={18} /> Add Timetable Entry
          </button>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '1rem 1.25rem', marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter size={16} color="var(--text-muted)" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Grade:</span>
            <select
              className="form-control"
              style={{ width: '130px' }}
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              {indianGrades.map(g => <option key={g} value={g}>{g} Grade</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Section:</span>
            <select
              className="form-control"
              style={{ width: '120px' }}
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              <option value="sec-A">sec-A</option>
              <option value="sec-B">sec-B</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="custom-table" style={{ minWidth: '800px' }}>
          <thead>
            <tr>
              <th style={{ width: '120px' }}>Day \ Period</th>
              {periods.map(p => (
                <th key={p} style={{ textAlign: 'center' }}>Period {p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map(day => (
              <tr key={day}>
                <td style={{ fontWeight: 800, background: 'rgba(255,255,255,0.02)', color: 'var(--accent-primary)' }}>
                  {day}
                </td>
                {periods.map(p => {
                  const slot = timetable.find(t => t.day === day && Number(t.period) === p);
                  return (
                    <td key={p} style={{ padding: '0.75rem', verticalAlign: 'top' }}>
                      {slot ? (
                        <div
                          style={{
                            padding: '0.65rem',
                            borderRadius: '10px',
                            background: 'var(--bg-card-hover)',
                            border: '1px solid var(--border-color)',
                            fontSize: '0.8rem',
                            position: 'relative'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{slot.subject}</div>
                            {isTeacherOrAdmin && (
                              <div style={{ display: 'flex', gap: '0.25rem' }}>
                                <button
                                  onClick={() => handleOpenEditSlotModal(slot)}
                                  title="Edit Slot"
                                  style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', padding: '2px' }}
                                >
                                  <Edit3 size={13} />
                                </button>
                                {isAdminOrPrincipal && (
                                  <button
                                    onClick={() => handleDeleteSlot(slot)}
                                    title="Delete Slot"
                                    style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '2px' }}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <div style={{ color: 'var(--accent-cyan)', fontSize: '0.75rem', marginTop: '0.2rem' }}>👨‍🏫 {slot.teacher}</div>
                          <div style={{ color: 'var(--text-dim)', fontSize: '0.7rem', marginTop: '0.15rem' }}>📍 {slot.room || 'Classroom'}</div>
                        </div>
                      ) : (
                        <div style={{ padding: '0.75rem 0.5rem', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.75rem', fontStyle: 'italic' }}>
                          Free Period
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal: Add or Edit Timetable Slot */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSlot ? 'Edit Timetable Slot' : 'Add Timetable Slot'}
      >
        <form onSubmit={handleSaveSlot}>
          <div className="form-row">
            <div className="form-group">
              <label>Day of Week</label>
              <select
                className="form-control"
                value={formData.day}
                onChange={(e) => setFormData({ ...formData, day: e.target.value })}
              >
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Period Number</label>
              <select
                className="form-control"
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: Number(e.target.value) })}
              >
                {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Subject</label>
              <input
                type="text"
                className="form-control"
                placeholder="Mathematics"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Assigned Teacher</label>
              <input
                type="text"
                className="form-control"
                placeholder="Sarah Jenkins"
                value={formData.teacher}
                onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Room / Laboratory</label>
            <input
              type="text"
              className="form-control"
              placeholder="Classroom 301"
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingSlot ? 'Update Slot' : 'Add Slot'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
