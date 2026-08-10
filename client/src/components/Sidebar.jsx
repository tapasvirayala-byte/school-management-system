import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  CreditCard,
  Clock,
  BrainCircuit,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ currentPage, setCurrentPage, isOpen, setIsOpen }) {
  const { user, logout } = useAuth();
  const role = user?.role || 'ADMIN';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] },
    { id: 'students', label: 'Students', icon: Users, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] },
    { id: 'teachers', label: 'Teachers', icon: UserCheck, roles: ['ADMIN', 'PRINCIPAL'] },
    { id: 'classes', label: 'Classes', icon: BookOpen, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER'] },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] },
    { id: 'exams', label: 'Exams', icon: GraduationCap, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] },
    { id: 'fees', label: 'Fees', icon: CreditCard, roles: ['ADMIN', 'PRINCIPAL', 'PARENT'] },
    { id: 'timetable', label: 'Timetable', icon: Clock, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] },
    { id: 'analytics', label: 'AI Insights', icon: BrainCircuit, roles: ['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT'] }
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(role));

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🎓</div>
          <div>
            <div className="sidebar-logo-text">EDUPILOT</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600 }}>School OS v2.5</div>
          </div>
        </div>

        <nav>
          <ul className="nav-list">
            {filteredItems.map(item => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <li key={item.id}>
                  <a
                    className={`nav-item-link ${isActive ? 'active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage(item.id);
                      if (window.innerWidth <= 992) setIsOpen(false);
                    }}
                    href={`#${item.id}`}
                  >
                    <Icon size={18} style={{ minWidth: '18px' }} />
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div>
        <div style={{ padding: '0.65rem 0.85rem', marginBottom: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={14} color={role === 'PRINCIPAL' ? 'var(--accent-cyan)' : 'var(--accent-emerald)'} />
            <span>Role: <strong style={{ color: 'var(--accent-primary)' }}>{role}</strong></span>
          </div>
        </div>

        <button
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'flex-start', padding: '0.55rem 0.85rem', fontSize: '0.825rem' }}
          onClick={logout}
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
