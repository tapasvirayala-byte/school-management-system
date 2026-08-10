import React, { useState, useEffect } from 'react';
import { ShieldCheck, Radio, Send, CheckCircle, Smartphone, Lock, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import { apiRequest } from '../services/api';

export default function GatewayConfigModal({ isOpen, onClose }) {
  const [gatewayConfig, setGatewayConfig] = useState({
    provider: 'Twilio / WhatsApp Business Cloud API',
    senderHeader: 'EDUPILOT-OFFICIAL',
    officialPhone: '+1 800 555 EDUPILOT',
    privacyMasking: 'ENABLED (Personal Staff Numbers Masked 100%)',
    status: 'ACTIVE'
  });

  const [broadcastData, setBroadcastData] = useState({
    title: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchConfig = async () => {
    try {
      const res = await apiRequest('/notices/gateway-config');
      if (res.gateway) setGatewayConfig(res.gateway);
    } catch (err) {
      console.error('Failed to load gateway configuration:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchConfig();
    }
  }, [isOpen]);

  const handleUpdateConfig = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    try {
      await apiRequest('/notices/gateway-config', 'POST', gatewayConfig);
      setSuccessMsg('Official School Gateway Configuration Saved Successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to update gateway settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastData.title || !broadcastData.message) {
      alert('Please enter a title and message for the broadcast.');
      return;
    }

    setLoading(true);
    setSuccessMsg('');
    try {
      const res = await apiRequest('/notices/broadcast-sms', 'POST', broadcastData);
      setSuccessMsg(`🚀 ${res.message}`);
      setBroadcastData({ title: '', message: '' });
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      alert(err.message || 'Broadcast failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official School SMS & WhatsApp Gateway Hub">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Privacy Shield Banner */}
        <div style={{ padding: '0.85rem 1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid var(--accent-emerald)', borderRadius: '12px', fontSize: '0.825rem', color: '#10b981', display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
          <Lock size={20} style={{ minWidth: '20px', marginTop: '0.1rem' }} />
          <div>
            <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.15rem' }}>🔒 Staff Privacy Protection Enabled</strong>
            All student absence alerts, fee receipts, and school circulars are routed exclusively through this official school gateway. Personal staff phone numbers are 100% masked from parents.
          </div>
        </div>

        {successMsg && (
          <div style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid var(--accent-cyan)', color: 'var(--accent-cyan)', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600 }}>
            {successMsg}
          </div>
        )}

        {/* Form 1: Gateway Account Settings */}
        <form onSubmit={handleUpdateConfig} style={{ background: 'var(--bg-card-hover)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Radio size={16} color="var(--accent-primary)" /> Official Gateway Settings (Admin / Principal Only)
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Official Service Provider</label>
              <select
                className="form-control"
                value={gatewayConfig.provider}
                onChange={(e) => setGatewayConfig({ ...gatewayConfig, provider: e.target.value })}
              >
                <option value="Twilio / WhatsApp Business Cloud API">Twilio & WhatsApp Business Cloud API</option>
                <option value="Fast2SMS Business Enterprise Route">Fast2SMS Business Enterprise Route</option>
                <option value="MSG91 Official School Gateway">MSG91 Official School Gateway</option>
              </select>
            </div>

            <div className="form-group">
              <label>Official Sender ID / Header</label>
              <input
                type="text"
                className="form-control"
                value={gatewayConfig.senderHeader}
                onChange={(e) => setGatewayConfig({ ...gatewayConfig, senderHeader: e.target.value })}
                placeholder="e.g. EDUPILOT-OFFICIAL"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Official School Contact Number</label>
              <input
                type="text"
                className="form-control"
                value={gatewayConfig.officialPhone}
                onChange={(e) => setGatewayConfig({ ...gatewayConfig, officialPhone: e.target.value })}
                placeholder="+1 800 555 EDUPILOT"
                required
              />
            </div>
            <div className="form-group">
              <label>Privacy Masking Status</label>
              <input
                type="text"
                className="form-control"
                value={gatewayConfig.privacyMasking}
                disabled
                style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', fontWeight: 700 }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-secondary btn-sm" disabled={loading}>
              <CheckCircle size={14} /> Save Gateway Settings
            </button>
          </div>
        </form>

        {/* Form 2: Mass Broadcast Alert Tool */}
        <form onSubmit={handleSendBroadcast} style={{ background: 'var(--bg-card-hover)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Send size={16} color="var(--accent-cyan)" /> Mass Parent Broadcast Alert (WhatsApp & SMS)
          </div>

          <div className="form-group">
            <label>Circular Title / Subject</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Rainy Day School Holiday Circular"
              value={broadcastData.title}
              onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Broadcast Message Text</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Type message to broadcast to all registered parent mobile numbers via the official gateway..."
              value={broadcastData.message}
              onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={14} /> Broadcast to All Parents
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
