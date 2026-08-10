import React from 'react';
import { Megaphone, Calendar, Tag, User } from 'lucide-react';

export default function NoticeBoard({ notices = [] }) {
  if (notices.length === 0) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
        <p>No current school announcements.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel">
      <div className="panel-header">
        <h3 className="panel-title">
          <Megaphone size={20} color="var(--accent-primary)" />
          School Announcements & Notices
        </h3>
        <span className="badge badge-info">{notices.length} Active Notices</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {notices.map((notice) => (
          <div
            key={notice.id}
            style={{
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-card-hover)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                {notice.title}
              </span>
              <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                <Tag size={10} /> {notice.category || 'General'}
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {notice.content}
            </p>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={12} /> {notice.date}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <User size={12} /> {notice.author}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
