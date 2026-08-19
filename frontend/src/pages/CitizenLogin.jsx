import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function CitizenLogin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('mobile'); // 'mobile' | 'email'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSignup) {
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: identifier,
            password: password,
            full_name: fullName,
            role: 'citizen'
          }),
        });
        if (response.ok) {
          alert('Signup successful! Please sign in.');
          setIsSignup(false);
        } else {
          const err = await response.json();
          alert(`Signup failed: ${err.detail}`);
        }
      } catch (err) {
        console.error(err);
        alert('Network error connecting to backend.');
      }
      return;
    }

    try {
      const response = await fetch('/api/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          username: identifier,
          password: password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('token', data.access_token);
        if (data.full_name) localStorage.setItem('full_name', data.full_name);
        localStorage.setItem('email', identifier);
        navigate('/dashboard/citizen');
      } else {
        alert('Login failed. Please check your credentials.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error connecting to backend.');
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      {/* Hero Panel (Left) */}
      <div className="hero-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
          <div style={{
            width: '42px', height: '42px', background: 'var(--butter)',
            borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', color: 'var(--imperial-dark)', fontWeight: 'bold'
          }}>
            🏛️
          </div>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '24px', fontWeight: 'bold' }}>GovFlow</div>
            <div style={{ fontSize: '11px', opacity: 0.8, letterSpacing: '0.5px' }}>AI-Powered Document System</div>
          </div>
        </div>

        <h1 style={{ fontSize: '42px', lineHeight: '1.25', marginBottom: '16px', fontWeight: '800' }}>
          Your Government,<br />
          <span style={{ color: 'var(--butter)' }}>at your fingertips</span>
        </h1>
        
        <p style={{ fontSize: '15px', opacity: 0.9, maxWidth: '440px', lineHeight: '1.6', marginBottom: '36px' }}>
          Track applications, RTI requests, and grievances in real time. Know your deadlines. Get notified instantly.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
            <span style={{ background: 'rgba(255,255,255,0.15)', padding: '6px 10px', borderRadius: '8px' }}>📄</span>
            Submit &amp; track applications 24×7
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
            <span style={{ background: 'rgba(255,255,255,0.15)', padding: '6px 10px', borderRadius: '8px' }}>⏱️</span>
            Real-time SLA deadline visibility
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
            <span style={{ background: 'rgba(255,255,255,0.15)', padding: '6px 10px', borderRadius: '8px' }}>🔔</span>
            Notifications in Hindi, Marathi &amp; English
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' }}>
            <span style={{ background: 'rgba(255,255,255,0.15)', padding: '6px 10px', borderRadius: '8px' }}>🔒</span>
            Tamper-evident audit trail on every file
          </div>
        </div>

        <div style={{ fontSize: '12px', opacity: 0.75 }}>
          Ministry of Electronics &amp; Information Technology · Government of India
        </div>
      </div>

      {/* Form Panel (Right) */}
      <div className="form-panel">
        <div style={{ marginBottom: '28px' }}>
          <Link to="/" style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: '16px' }}>
            ← Back to Home
          </Link>
          <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--imperial-red)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block' }}>
            {isSignup ? 'Join GovFlow' : 'Welcome back'}
          </span>
          <h2 style={{ fontSize: '32px', color: 'var(--text-dark)', marginTop: '4px' }}>
            {isSignup ? 'Citizen Sign Up' : 'Citizen Sign In'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {isSignup ? 'Create an account to track your applications and grievances.' : 'Access your applications, grievances, and RTI requests.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="tab-switcher">
          <button
            type="button"
            className={`tab-btn ${tab === 'mobile' ? 'active' : ''}`}
            onClick={() => setTab('mobile')}
          >
            📱 Mobile Number
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'email' ? 'active' : ''}`}
            onClick={() => setTab('email')}
          >
            ✉️ Email Address
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  className="form-input"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={isSignup}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">
              {tab === 'mobile' ? (isSignup ? 'Email Address (Mobile Auth coming soon)' : 'Mobile Number') : 'Email Address'}
            </label>
            <div className="input-wrapper">
              <span className="input-icon">{tab === 'mobile' ? '📱' : '✉️'}</span>
              <input
                className="form-input"
                type={tab === 'mobile' && !isSignup ? 'tel' : 'email'}
                placeholder={tab === 'mobile' && !isSignup ? '+91 98765 43210' : 'citizen@example.gov.in'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ margin: 0 }}>Password</label>
              {!isSignup && (
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('OTP reset link sent to your registered mobile/email.'); }} style={{ fontSize: '12px', color: 'var(--imperial-red)', fontWeight: '600' }}>
                  Forgot Password?
                </a>
              )}
            </div>
            <div className="input-wrapper">
              <span className="input-icon">🔑</span>
              <input
                className="form-input"
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
            {isSignup ? 'Create Account →' : 'Sign In to Citizen Portal →'}
          </button>
          
          <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '14px' }}>
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" onClick={() => setIsSignup(!isSignup)} style={{ background: 'none', border: 'none', color: 'var(--imperial-red)', fontWeight: 'bold', cursor: 'pointer' }}>
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </form>

        <div style={{
          marginTop: '32px',
          padding: '16px',
          background: 'var(--vanilla)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--butter)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-dark)' }}>Government Officer?</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Access departmental workflow &amp; SLA queues</div>
          </div>
          <Link to="/login/officer" style={{
            fontSize: '12px',
            fontWeight: '700',
            color: 'var(--imperial-red)',
            padding: '8px 14px',
            background: 'var(--white)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--imperial-soft)'
          }}>
            Officer Login
          </Link>
        </div>
      </div>
    </div>
  );
}
