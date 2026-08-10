import React from 'react';

export default function StatCard({ title, value, icon: Icon, trend, trendValue, iconBg, iconColor, gradient }) {
  return (
    <div
      className="stat-card"
      style={{
        '--card-accent-grad': gradient || 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
      }}
    >
      <div
        className="stat-icon-wrapper"
        style={{
          background: iconBg || 'rgba(99, 102, 241, 0.15)',
          color: iconColor || '#6366f1'
        }}
      >
        {Icon && <Icon size={24} />}
      </div>

      <div className="stat-details">
        <span className="stat-title">{title}</span>
        <span className="stat-value">{value}</span>
        {trendValue && (
          <span className={`stat-trend ${trend === 'up' ? 'trend-up' : 'trend-down'}`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}
          </span>
        )}
      </div>
    </div>
  );
}
