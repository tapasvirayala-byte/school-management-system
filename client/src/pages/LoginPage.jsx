import React, { useState } from 'react';
import { LogIn, Shield, UserCheck, Eye, Users, HeartHandshake, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [loginMode, setLoginMode] = useState('PARENT'); // 'PARENT' or 'STAFF'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [rollNo, setRollNo] = useState('101');
  const [dob, setDob] = useState('2012-05-15');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (loginMode === 'PARENT') {
        const dobRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dobRegex.test(dob.trim())) {
          setError('Date of birth must be in YYYY-MM-DD format (e.g. 2012-05-15).');
          setLoading(false);
          return;
        }
        await login({ loginType: 'PARENT', rollNo: rollNo.trim(), dob: dob.trim() });
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (type, arg1, arg2) => {
    setError('');
    setLoading(true);
    try {
      if (type === 'PARENT') {
        setLoginMode('PARENT');
        setRollNo(arg1);
        setDob(arg2);
        await login({ loginType: 'PARENT', rollNo: arg1, dob: arg2 });
      } else {
        setLoginMode('STAFF');
        setEmail(arg1);
        setPassword(arg2);
        await login(arg1, arg2);
      }
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)', padding: '1.5rem' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--grad-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', marginBottom: '0.85rem', boxShadow: 'var(--shadow-glow)' }}>
            🎓
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>EDUPILOT Portal</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>School Management & Parent Progress Tracking</p>
        </div>

        {/* Card */}
        <div className="glass-panel" style={{ padding: '1.85rem' }}>
          {/* Mode Selector Tabs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.04)', padding: '0.35rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <button
              className={`btn ${loginMode === 'PARENT' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.8rem', padding: '0.5rem', justifyContent: 'center' }}
              onClick={() => { setLoginMode('PARENT'); setError(''); }}
              type="button"
            >
              <HeartHandshake size={15} /> Parent Portal
            </button>

            <button
              className={`btn ${loginMode === 'STAFF' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.8rem', padding: '0.5rem', justifyContent: 'center' }}
              onClick={() => { setLoginMode('STAFF'); setError(''); }}
              type="button"
            >
              <Shield size={15} /> Staff / Admin
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid var(--accent-rose)', color: 'var(--accent-rose)', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {loginMode === 'PARENT' ? (
              <>
                <div className="form-group">
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Child Roll Number</span>
                    <span style={{ fontSize: '0.725rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>e.g. 101, 102</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Child Roll No (e.g. 101)"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Child Date of Birth (YYYY-MM-DD)</span>
                    <span style={{ fontSize: '0.725rem', color: 'var(--accent-rose)', fontWeight: 600 }}>YYYY-MM-DD</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="YYYY-MM-DD (e.g. 2012-05-15)"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      required
                    />
                    <Calendar size={16} style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                    🔒 Security Requirement: Format must strictly be <strong>YYYY-MM-DD</strong>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Staff / Admin Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="admin@school.com, teacher@school.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem' }} disabled={loading}>
              <LogIn size={18} />
              <span>{loading ? 'Authenticating...' : loginMode === 'PARENT' ? 'Enter Parent Portal' : 'Sign In to Dashboard'}</span>
            </button>
          </form>

          {/* Quick Demo Login Cards */}
          <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.725rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', textAlign: 'center' }}>
              Instant 1-Click Demo Logins
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickDemoLogin('PARENT', '101', '2012-05-15')}
                style={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                disabled={loading}
              >
                <HeartHandshake size={13} color="var(--accent-rose)" /> Parent Portal Demo
              </button>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickDemoLogin('STAFF', 'teacher@school.com', 'teacher123')}
                style={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                disabled={loading}
              >
                <UserCheck size={13} color="var(--accent-emerald)" /> Teacher Demo
              </button>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickDemoLogin('STAFF', 'principal@school.com', 'principal123')}
                style={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                disabled={loading}
              >
                <Eye size={13} color="var(--accent-cyan)" /> Principal Demo
              </button>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickDemoLogin('STAFF', 'admin@school.com', 'admin123')}
                style={{ justifyContent: 'flex-start', fontSize: '0.75rem' }}
                disabled={loading}
              >
                <Shield size={13} color="var(--accent-primary)" /> Admin Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
