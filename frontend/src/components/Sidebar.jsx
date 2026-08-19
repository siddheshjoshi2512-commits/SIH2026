import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navigate = useNavigate();

  const userName = localStorage.getItem('full_name') || 'Citizen';
  const userEmail = localStorage.getItem('email') || '';

  const navItems = [
    { id: 'overview', label: 'Overview & Status', icon: '📊' },
    { id: 'applications', label: 'My Applications', icon: '📄', count: 3 },
    { id: 'rti', label: 'RTI Requests', icon: '📜', count: 1 },
    { id: 'grievances', label: 'Grievances', icon: '⚖️' },
    { id: 'vault', label: 'Document Vault', icon: '📁' },
    { id: 'help', label: 'Help & FAQ', icon: '❓' },
  ];

  return (
    <div style={{
      width: 'var(--sidebar-w)',
      flexShrink: 0,
      background: 'linear-gradient(180deg, var(--imperial-dark) 0%, var(--imperial-red) 100%)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      zIndex: 100,
      color: '#ffffff'
    }}>
      {/* Brand Header */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '38px', height: '38px', background: 'var(--butter)',
          borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', fontWeight: 'bold', color: 'var(--imperial-dark)'
        }}>
          🏛️
        </div>
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '20px', fontWeight: '700' }}>GovFlow</div>
          <div style={{ fontSize: '10px', opacity: 0.7 }}>Citizen Portal · Govt of India</div>
        </div>
      </div>

      {/* Citizen Profile Card */}
      <div style={{
        margin: '16px 16px 8px', padding: '12px 14px', background: 'rgba(255,255,255,0.10)',
        border: '1px solid rgba(255,255,255,0.15)', borderRadius: 'var(--radius-md)',
        display: 'flex', alignItems: 'center', gap: '12px'
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%', background: 'var(--butter)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px'
        }}>
          👤
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: '700' }}>{userName}</div>
          {userEmail && <div style={{ fontSize: '10px', opacity: 0.7 }}>{userEmail}</div>}
        </div>
      </div>

      {/* Nav Menu */}
      <div style={{ marginTop: '16px', flex: 1, padding: '0 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', opacity: 0.5, padding: '4px 12px', marginBottom: '8px' }}>
          Portal Navigation
        </div>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: isActive ? 'rgba(255,255,255,0.18)' : 'transparent',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: isActive ? '700' : '500',
                cursor: 'pointer',
                marginBottom: '4px',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.count && (
                <span style={{
                  background: 'var(--butter)', color: 'var(--imperial-dark)',
                  fontSize: '10px', fontWeight: '800', padding: '2px 7px', borderRadius: '50px'
                }}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer / Switch portal */}
      <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('full_name');
            localStorage.removeItem('email');
            navigate('/login/citizen');
          }}
          style={{
            width: '100%', padding: '9px', background: 'rgba(0,0,0,0.2)',
            border: '1px solid rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)',
            color: '#ffffff', fontSize: '12px', fontWeight: '600', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
          }}
        >
          🚪 Sign Out
        </button>
      </div>
    </div>
  );
}
