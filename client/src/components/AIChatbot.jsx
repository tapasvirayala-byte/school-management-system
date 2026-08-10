import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, RotateCcw, ExternalLink } from 'lucide-react';
import { apiRequest } from '../services/api';

// Cute SVG Panda Avatar Component
function CutePandaIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Panda Ears */}
      <circle cx="24" cy="24" r="16" fill="#1e293b" />
      <circle cx="76" cy="24" r="16" fill="#1e293b" />
      <circle cx="24" cy="24" r="9" fill="#e2e8f0" opacity="0.3" />
      <circle cx="76" cy="24" r="9" fill="#e2e8f0" opacity="0.3" />

      {/* Head */}
      <circle cx="50" cy="52" r="38" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />

      {/* Eye Patches */}
      <ellipse cx="33" cy="48" rx="12" ry="14" fill="#1e293b" transform="rotate(-15 33 48)" />
      <ellipse cx="67" cy="48" rx="12" ry="14" fill="#1e293b" transform="rotate(15 67 48)" />

      {/* Eyes & Sparkles */}
      <circle cx="34" cy="46" r="4" fill="#ffffff" />
      <circle cx="66" cy="46" r="4" fill="#ffffff" />
      <circle cx="35.5" cy="44.5" r="1.5" fill="#38bdf8" />
      <circle cx="67.5" cy="44.5" r="1.5" fill="#38bdf8" />

      {/* Blushing Cheeks */}
      <ellipse cx="24" cy="58" rx="6" ry="4" fill="#f43f5e" opacity="0.5" />
      <ellipse cx="76" cy="58" rx="6" ry="4" fill="#f43f5e" opacity="0.5" />

      {/* Nose */}
      <ellipse cx="50" cy="57" rx="5" ry="3.5" fill="#0f172a" />

      {/* Cute Smile */}
      <path d="M 44 63 Q 50 68 56 63" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function AIChatbot({ setCurrentPage }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: '🐼 Hi there! I am your cute **Panda EduAI Assistant**. Ask me about **student attendance**, **counter fee dues**, **class rosters**, or **holidays**!',
      action: null,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendPrompt = async (promptText) => {
    const textToSend = promptText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const res = await apiRequest('/analytics/ai-chat', 'POST', { prompt: textToSend });

      const aiMsg = {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: res.reply || 'Here is the data requested.',
        action: res.action || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: 'ai_err_' + Date.now(),
          sender: 'ai',
          text: '🐼 Oops! I had trouble connecting to school database records. Please verify server connection.',
          action: null,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteAction = (action) => {
    if (!action || !action.targetPage) return;
    if (setCurrentPage) {
      setCurrentPage(action.targetPage);
    }
    setIsOpen(false);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'msg_welcome',
        sender: 'ai',
        text: '🐼 Hi there! I am your cute **Panda EduAI Assistant**. Ask me about **student attendance**, **counter fee dues**, **class rosters**, or **holidays**!',
        action: null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <>
      {/* Cute Hovering Floating Panda Trigger Avatar (Bottom-Right) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 9999,
          width: '58px',
          height: '58px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          border: '2px solid rgba(99,102,241,0.4)',
          boxShadow: '0 8px 25px rgba(0,0,0,0.35)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          padding: 0
        }}
        className="cute-panda-btn"
        title="Click Panda for AI Assistant! 🐼"
      >
        <div className="cute-panda-hover-wrapper">
          <CutePandaIcon size={44} />
        </div>
      </button>

      {/* Floating Chatbot Drawer Window */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '88px',
            right: '20px',
            width: '370px',
            height: '510px',
            zIndex: 10000,
            background: 'var(--bg-modal, #0f172a)',
            borderRadius: '20px',
            border: '1px solid var(--border-accent, rgba(99,102,241,0.35))',
            boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Header with Cute Panda */}
          <div
            style={{
              padding: '0.85rem 1rem',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.25) 0%, rgba(168,85,247,0.25) 100%)',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{ background: '#ffffff', borderRadius: '50%', padding: '2px', boxShadow: '0 2px 8px rgba(0,0,0,0.2)', display: 'flex' }}>
                <CutePandaIcon size={32} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.925rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  EDUPILOT Panda <span style={{ fontSize: '0.75rem' }}>🐼</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>Your Cute AI Helper</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button onClick={handleClearChat} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }} title="Reset Chat">
                <RotateCcw size={14} />
              </button>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.2rem' }} title="Close">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div style={{ flex: 1, padding: '0.85rem 1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                <div
                  style={{
                    maxWidth: '86%',
                    padding: '0.75rem 0.95rem',
                    borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    background: msg.sender === 'user' ? 'var(--grad-primary)' : 'var(--bg-card-hover)',
                    color: msg.sender === 'user' ? '#ffffff' : 'var(--text-main)',
                    border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                    fontSize: '0.825rem',
                    lineHeight: '1.4',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {msg.text}

                  {msg.action && (
                    <div style={{ marginTop: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
                      <button
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%', fontSize: '0.75rem', padding: '0.3rem 0.6rem', justifyContent: 'center' }}
                        onClick={() => handleExecuteAction(msg.action)}
                      >
                        <ExternalLink size={12} /> {msg.action.buttonLabel || 'Jump to Record'}
                      </button>
                    </div>
                  )}
                </div>

                <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: '0.2rem', padding: '0 0.25rem' }}>
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem', color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600 }}>
                <CutePandaIcon size={20} /> Panda is fetching school data...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Pills */}
          <div style={{ padding: '0.4rem 0.75rem', background: 'rgba(0,0,0,0.15)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.35rem', overflowX: 'auto', fontSize: '0.7rem' }}>
            <button className="badge badge-info" style={{ cursor: 'pointer', border: 'none' }} onClick={() => handleSendPrompt('Show attendance for Roll #101')}>
              📊 Attendance Roll #101
            </button>
            <button className="badge badge-warning" style={{ cursor: 'pointer', border: 'none' }} onClick={() => handleSendPrompt('Show fee details for Roll #101')}>
              💳 Fee Dues Roll #101
            </button>
            <button className="badge badge-success" style={{ cursor: 'pointer', border: 'none' }} onClick={() => handleSendPrompt('Show class 10th roster')}>
              🏫 Class 10th
            </button>
            <button className="badge badge-info" style={{ cursor: 'pointer', border: 'none' }} onClick={() => handleSendPrompt('Show school holidays')}>
              📅 Holidays
            </button>
          </div>

          {/* Footer Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt();
            }}
            style={{ padding: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem', background: 'var(--bg-sidebar)' }}
          >
            <input
              type="text"
              className="form-control"
              style={{ fontSize: '0.8rem', padding: '0.55rem 0.85rem' }}
              placeholder="Ask Panda about student attendance, fees..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !inputQuery.trim()} style={{ padding: '0.55rem 0.85rem' }}>
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
