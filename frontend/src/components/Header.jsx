import React, { useState } from 'react';

export default function Header({ onNewApplication }) {
  const [lang, setLang] = useState('en');
  const [search, setSearch] = useState('');

  return (
    <header className="top-header">
      {/* Search Input */}
      <div style={{ position: 'relative', width: '320px' }}>
        <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '15px', color: 'var(--text-muted)' }}>
          🔍
        </span>
        <input
          type="text"
          placeholder="Search application ID, RTI or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px 8px 38px',
            background: 'var(--cream)',
            border: '1px solid var(--butter)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            outline: 'none'
          }}
        />
      </div>

      {/* Actions & Language */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Language selector */}
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          style={{
            padding: '6px 12px',
            background: 'var(--vanilla)',
            border: '1px solid var(--butter)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          <option value="en">🌐 English</option>
          <option value="hi">🌐 हिंदी (Hindi)</option>
          <option value="mr">🌐 मराठी (Marathi)</option>
        </select>

        {/* SLA Status Indicator */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px',
          fontWeight: '600', color: 'var(--success)', background: 'var(--success-bg)',
          padding: '5px 12px', borderRadius: '50px'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></span>
          SLA Tracker Active
        </div>

        {/* New Application CTA */}
        <button
          onClick={onNewApplication}
          style={{
            padding: '8px 16px',
            background: 'var(--imperial-red)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
            fontWeight: '700',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(200,16,46,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>➕</span> New Application
        </button>

        {/* Notification Bell */}
        <button style={{
          position: 'relative', width: '38px', height: '38px', borderRadius: '50%',
          background: 'var(--vanilla)', border: '1px solid var(--butter)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: '16px', cursor: 'pointer'
        }}>
          🔔
          <span style={{
            position: 'absolute', top: '2px', right: '2px', width: '9px', height: '9px',
            borderRadius: '50%', background: 'var(--imperial-red)'
          }}></span>
        </button>
      </div>
    </header>
  );
}
