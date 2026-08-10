import React, { useState, useEffect } from 'react';
import { BrainCircuit, Sparkles, AlertTriangle, CheckCircle, TrendingUp, Search } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AIAnalyticsPage() {
  const { user } = useAuth();
  const [rollNoInput, setRollNoInput] = useState(user?.rollNo || '101');
  const [predictionData, setPredictionData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPrediction = async (roll) => {
    setLoading(true);
    try {
      const res = await apiRequest(`/analytics/predict/${roll || '101'}`);
      setPredictionData(res);
    } catch (err) {
      console.error('Failed to run AI prediction:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrediction(rollNoInput);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPrediction(rollNoInput);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 700 }}>
            <Sparkles size={16} /> AI-POWERED ANALYTICS ENGINE
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>Student Performance & Risk Predictor</h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Machine learning grade projection, attendance impact analysis, and proactive intervention</p>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            className="form-control"
            style={{ width: '180px' }}
            placeholder="Roll No (e.g. 101, 103)"
            value={rollNoInput}
            onChange={(e) => setRollNoInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <BrainCircuit size={16} /> Analyze
          </button>
        </form>
      </div>

      {predictionData && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div className="glass-panel" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Analyzed Student</div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem' }}>{predictionData.studentName}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 600 }}>Roll #{predictionData.rollNo} • Class {predictionData.className}</div>
            </div>

            <div className="glass-panel" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Current Exam Average</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-cyan)', marginTop: '0.2rem' }}>{predictionData.currentMarksAverage}%</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Across all graded mid-terms</div>
            </div>

            <div className="glass-panel" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Attendance Rate</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: predictionData.currentAttendancePercentage >= 75 ? '#10b981' : '#f43f5e', marginTop: '0.2rem' }}>
                {predictionData.currentAttendancePercentage}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>75% required benchmark</div>
            </div>

            <div className="glass-panel" style={{ marginBottom: 0, background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(16,185,129,0.15) 100%)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>AI Predicted Grade</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', marginTop: '0.2rem' }}>
                {predictionData.prediction.predictedGrade} ({predictionData.prediction.predictedFinalScore}%)
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>Confidence Score: {predictionData.prediction.confidenceScore}</div>
            </div>
          </div>

          {/* AI Risk & Recommendation Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
            <div className="glass-panel">
              <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
                <AlertTriangle size={18} color="var(--accent-amber)" /> Academic Risk Level
              </h3>
              <div
                style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  textAlign: 'center',
                  background: predictionData.prediction.riskLevel.includes('HIGH')
                    ? 'rgba(244,63,94,0.15)'
                    : predictionData.prediction.riskLevel.includes('STAR')
                    ? 'rgba(16,185,129,0.15)'
                    : 'rgba(99,102,241,0.15)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  {predictionData.prediction.riskLevel}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Based on statistical trend vectors & attendance consistency
                </div>
              </div>
            </div>

            <div className="glass-panel">
              <h3 className="panel-title" style={{ marginBottom: '1rem' }}>
                <BrainCircuit size={18} color="var(--accent-primary)" /> AI Insights & Targeted Interventions
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {predictionData.prediction.recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '10px',
                      background: 'var(--bg-card-hover)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      fontSize: '0.9rem'
                    }}
                  >
                    <CheckCircle size={18} color="var(--accent-emerald)" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
