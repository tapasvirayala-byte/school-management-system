import React, { useState, useEffect } from 'react';
import { Search, Sun, Moon, Bell, Menu, Plus, Megaphone, Clock, Calendar, Trash2, Radio } from 'lucide-react';
import Modal from './Modal';
import GatewayConfigModal from './GatewayConfigModal';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function Header({ toggleSidebar, searchTerm, setSearchTerm }) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const [showNoticesDropdown, setShowNoticesDropdown] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);

  const [noticeFormData, setNoticeFormData] = useState({
    title: '',
    content: '',
    category: 'Official Announcement',
    targetRole: 'ALL'
  });

  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentDateTime.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const formattedTime = currentDateTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const fetchOfficialAnnouncements = async () => {
    try {
      const res = await apiRequest('/notices');
      const list = res.notices || [];
      setAnnouncements(list);
      setUnreadCount(list.length);
    } catch (err) {
      console.error('Failed to load official announcements:', err);
    }
  };

  useEffect(() => {
    fetchOfficialAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/notices', 'POST', noticeFormData);
      setIsNoticeModalOpen(false);
      setNoticeFormData({ title: '', content: '', category: 'Official Announcement', targetRole: 'ALL' });
      fetchOfficialAnnouncements();
    } catch (err) {
      alert(err.message || 'Failed to post official announcement.');
    }
  };

  const handleDeleteAnnouncement = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this official announcement?')) return;
    try {
      await apiRequest(`/notices/${id}`, 'DELETE');
      fetchOfficialAnnouncements();
    } catch (err) {
      alert(err.message || 'Failed to delete announcement.');
    }
  };

  return (
    <header className="header-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="icon-btn" onClick={toggleSidebar} style={{ display: 'flex' }}>
          <Menu size={20} />
        </button>

        <div className="header-search">
          <Search className="header-search-icon" size={16} />
          <input
            type="text"
            placeholder="Search students, teachers, subjects..."
            value={searchTerm || ''}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="header-actions">
        {/* Real-Time Live Clock & Local Date Chip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.4rem 0.85rem',
            background: 'var(--bg-card-hover)',
            borderRadius: '20px',
            border: '1px solid var(--border-color)',
            fontSize: '0.775rem',
            fontWeight: 700,
            color: 'var(--text-main)'
          }}
          title="Real-Time System Date & Time"
        >
          <Calendar size={14} color="var(--accent-primary)" />
          <span>{formattedDate}</span>
          <span style={{ color: 'var(--text-dim)', margin: '0 0.15rem' }}>•</span>
          <Clock size={14} color="var(--accent-cyan)" />
          <span style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{formattedTime}</span>
        </div>

        {/* Theme Toggle */}
        <button className="icon-btn" onClick={toggleTheme} title="Toggle Light/Dark Theme">
          {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#6366f1" />}
        </button>

        {/* Official Announcements & Notices Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className="icon-btn"
            onClick={() => {
              setShowNoticesDropdown(!showNoticesDropdown);
              setUnreadCount(0);
            }}
            title="Official Announcements"
          >
            <Bell size={18} />
            {unreadCount > 0 && <span className="notification-badge"></span>}
          </button>

          {showNoticesDropdown && (
            <div
              className="glass-panel"
              style={{
                position: 'absolute',
                right: 0,
                top: '50px',
                width: '380px',
                maxHeight: '480px',
                overflowY: 'auto',
                zIndex: 100,
                padding: '1rem',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Megaphone size={16} color="var(--accent-primary)" /> Official Announcements
                  </div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Posted by Admin & Principal</div>
                </div>

                {isAdminOrPrincipal && (
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', color: 'var(--accent-cyan)' }}
                      onClick={() => {
                        setShowNoticesDropdown(false);
                        setIsGatewayModalOpen(true);
                      }}
                      title="Official SMS & WhatsApp Gateway Hub"
                    >
                      <Radio size={12} /> Gateway
                    </button>
                    {announcements.length > 0 && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', color: 'var(--accent-rose)' }}
                        onClick={async () => {
                          if (!window.confirm('Clear ALL official announcements?')) return;
                          try {
                            await apiRequest('/notices/clear/all', 'DELETE');
                            fetchOfficialAnnouncements();
                          } catch (err) {
                            alert(err.message || 'Failed to clear announcements.');
                          }
                        }}
                      >
                        <Trash2 size={12} /> Clear
                      </button>
                    )}
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                      onClick={() => {
                        setShowNoticesDropdown(false);
                        setIsNoticeModalOpen(true);
                      }}
                    >
                      <Plus size={12} /> Post
                    </button>
                  </div>
                )}
              </div>

              {announcements.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {announcements.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '10px',
                        background: 'var(--bg-card-hover)',
                        border: '1px solid var(--border-color)',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span className="badge badge-info" style={{ fontSize: '0.65rem', marginBottom: '0.35rem' }}>
                          {item.category || 'Official Notice'}
                        </span>
                        {isAdminOrPrincipal && (
                          <button
                            onClick={(e) => handleDeleteAnnouncement(item.id, e)}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', padding: '0.1rem' }}
                            title="Delete Notice"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.25rem', lineHeight: '1.4' }}>{item.content}</div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                        <span>Author: <strong>{item.author || 'Admin'}</strong></span>
                        <span>{item.date || 'Today'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '1.5rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.825rem' }}>
                  No official announcements published.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal 1: Post Official Announcement */}
      <Modal isOpen={isNoticeModalOpen} onClose={() => setIsNoticeModalOpen(false)} title="Post Official Announcement">
        <form onSubmit={handleCreateAnnouncement}>
          <div className="form-group">
            <label>Announcement Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Annual Sports Day & Cultural Fest"
              value={noticeFormData.title}
              onChange={(e) => setNoticeFormData({ ...noticeFormData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category Badge</label>
              <select
                className="form-control"
                value={noticeFormData.category}
                onChange={(e) => setNoticeFormData({ ...noticeFormData, category: e.target.value })}
              >
                <option value="Official Announcement">Official Announcement</option>
                <option value="Holiday Circular">Holiday Circular</option>
                <option value="Examination Notice">Examination Notice</option>
                <option value="PTM Meeting">PTM Meeting</option>
              </select>
            </div>

            <div className="form-group">
              <label>Target Audience</label>
              <select
                className="form-control"
                value={noticeFormData.targetRole}
                onChange={(e) => setNoticeFormData({ ...noticeFormData, targetRole: e.target.value })}
              >
                <option value="ALL">All School (Parents, Teachers, Staff)</option>
                <option value="TEACHER">Faculty Staff Only</option>
                <option value="PARENT">Parents Only</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Announcement Content Details</label>
            <textarea
              className="form-control"
              rows={4}
              placeholder="Enter official circular message text..."
              value={noticeFormData.content}
              onChange={(e) => setNoticeFormData({ ...noticeFormData, content: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsNoticeModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary"><Megaphone size={14} /> Publish Announcement</button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Official Gateway Config & Broadcast Hub */}
      <GatewayConfigModal isOpen={isGatewayModalOpen} onClose={() => setIsGatewayModalOpen(false)} />
    </header>
  );
}
